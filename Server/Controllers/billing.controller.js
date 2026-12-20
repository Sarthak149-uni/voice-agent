import crypto from "node:crypto";
import { getCashfreeClient, getCashfreeEnvironment } from "../Configs/cashfree.js";
import { db, toSafeUser } from "../Configs/firebase.js";

const PRO_AMOUNT = 699;
const PRO_DURATION_DAYS = 90;

const cashfreeConfigured = () => Boolean(
  process.env.CASHFREE_APP_ID &&
  process.env.CASHFREE_SECRET_KEY &&
  ["SANDBOX", "PRODUCTION"].includes((process.env.CASHFREE_ENVIRONMENT || "SANDBOX").toUpperCase())
);

const getClientOrigin = () => {
  const origin = process.env.CLIENT_URL || process.env.ALLOWED_ORIGINS?.split(",")[0];
  if (!origin) return null;
  try { return new URL(origin).origin; } catch { return null; }
};

export const createOrder = async (req, res) => {
  try {
    if (!cashfreeConfigured()) {
      return res.status(503).json({ success: false, message: "Cashfree billing is not configured yet." });
    }

    const { plan, phone } = req.body || {};
    if (plan !== "pro") return res.status(400).json({ success: false, message: "Invalid plan selected." });

    const normalizedPhone = typeof phone === "string" ? phone.replace(/[^0-9]/g, "") : "";
    if (!/^[0-9]{10}$/.test(normalizedPhone)) {
      return res.status(400).json({ success: false, message: "Enter a valid 10-digit mobile number." });
    }

    const clientOrigin = getClientOrigin();
    if (!clientOrigin) return res.status(503).json({ success: false, message: "Client return URL is not configured." });

    const userRef = db.collection("users").doc(req.userId);
    const userDoc = await userRef.get();
    if (!userDoc.exists || !userDoc.data().isSetupComplete) {
      return res.status(404).json({ success: false, message: "Complete your assistant setup before upgrading." });
    }

    const user = userDoc.data();
    if (user.plan === "pro" && user.proExpiresAt && new Date(user.proExpiresAt).getTime() > Date.now()) {
      return res.status(409).json({ success: false, message: "Your Pro plan is already active." });
    }

    const orderId = "ellira_" + Date.now() + "_" + crypto.randomBytes(6).toString("hex");
    const request = {
      order_id: orderId,
      order_amount: PRO_AMOUNT,
      order_currency: "INR",
      customer_details: {
        customer_id: req.userId,
        customer_name: String(user.name || "ElliraAI customer").slice(0, 100),
        customer_email: user.email,
        customer_phone: normalizedPhone,
      },
      order_meta: { return_url: clientOrigin + "/billing?order_id={order_id}" },
    };

    await userRef.update({ phone: normalizedPhone, updatedAt: new Date().toISOString() });

    const billingRef = db.collection("billings").doc(orderId);
    const now = new Date().toISOString();
    await billingRef.create({
      orderId, userId: req.userId, plan: "pro", amount: PRO_AMOUNT,
      currency: "INR", phone: normalizedPhone, status: "creating",
      createdAt: now, updatedAt: now,
    });

    const cashfree = getCashfreeClient();
    let gatewayResponse;
    try {
      gatewayResponse = await cashfree.PGCreateOrder(request);
    } catch (error) {
      await billingRef.update({ status: "failed", updatedAt: new Date().toISOString() });
      throw error;
    }
    const paymentSessionId = gatewayResponse.data?.payment_session_id;
    if (!paymentSessionId) {
      await billingRef.update({ status: "failed", updatedAt: new Date().toISOString() });
      throw new Error("Cashfree did not return a payment session");
    }

    await billingRef.update({ status: "created", updatedAt: new Date().toISOString() });

    return res.status(201).json({
      success: true,
      paymentSessionId,
      orderId,
      environment: getCashfreeEnvironment().toLowerCase(),
    });
  } catch (error) {
    console.error("Cashfree order creation failed:", error.response?.data || error.message);
    return res.status(502).json({ success: false, message: "Unable to create a payment order. Please try again." });
  }
};

export const verifyBilling = async (req, res) => {
  try {
    if (!cashfreeConfigured()) {
      return res.status(503).json({ success: false, message: "Cashfree billing is not configured yet." });
    }

    const { orderId } = req.body || {};
    if (typeof orderId !== "string" || !/^ellira_[0-9]+_[a-f0-9]{12}$/.test(orderId)) {
      return res.status(400).json({ success: false, message: "Invalid order ID." });
    }

    const billingRef = db.collection("billings").doc(orderId);
    const billingDoc = await billingRef.get();
    if (!billingDoc.exists || billingDoc.data().userId !== req.userId) {
      return res.status(404).json({ success: false, message: "Payment order not found." });
    }

    const billing = billingDoc.data();
    if (billing.plan !== "pro" || Number(billing.amount) !== PRO_AMOUNT || billing.currency !== "INR") {
      return res.status(409).json({ success: false, message: "The stored payment order does not match the selected plan." });
    }

    const userRef = db.collection("users").doc(req.userId);
    if (billing.status === "paid") {
      const currentUser = await userRef.get();
      return res.json({ success: true, message: "Payment already verified.", user: toSafeUser({ id: currentUser.id, ...currentUser.data() }) });
    }

    if (billing.status !== "created") {
      return res.status(409).json({ success: false, message: "This payment order is not available for verification." });
    }

    const cashfree = getCashfreeClient();
    const [orderResponse, paymentsResponse] = await Promise.all([
      cashfree.PGFetchOrder(orderId),
      cashfree.PGOrderFetchPayments(orderId),
    ]);
    const order = orderResponse.data || {};
    const payments = Array.isArray(paymentsResponse.data) ? paymentsResponse.data : [];
    const successfulPayment = payments.find((payment) => payment.payment_status === "SUCCESS");

    if (order.order_id !== orderId || order.order_status !== "PAID" ||
        Number(order.order_amount) !== Number(billing.amount) ||
        order.order_currency !== billing.currency || !successfulPayment) {
      return res.status(409).json({ success: false, message: "Payment is not confirmed yet. Refresh this page in a moment." });
    }

    await db.runTransaction(async (transaction) => {
      const freshBilling = await transaction.get(billingRef);
      const freshUser = await transaction.get(userRef);
      if (!freshBilling.exists || !freshUser.exists || freshBilling.data().userId !== req.userId) {
        throw new Error("Payment ownership validation failed");
      }
      if (freshBilling.data().status === "paid") return;

      const existingExpiry = freshUser.data().plan === "pro" && freshUser.data().proExpiresAt
        ? new Date(freshUser.data().proExpiresAt).getTime() : 0;
      const startAt = Math.max(Date.now(), Number.isFinite(existingExpiry) ? existingExpiry : 0);
      const expiresAt = new Date(startAt + PRO_DURATION_DAYS * 24 * 60 * 60 * 1000).toISOString();

      transaction.update(userRef, { plan: "pro", proExpiresAt: expiresAt, updatedAt: new Date().toISOString() });
      transaction.update(billingRef, {
        status: "paid",
        paymentId: String(successfulPayment.cf_payment_id || ""),
        paymentStatus: successfulPayment.payment_status,
        updatedAt: new Date().toISOString(),
      });
    });

    const updatedUser = await userRef.get();
    return res.json({ success: true, user: toSafeUser({ id: updatedUser.id, ...updatedUser.data() }) });
  } catch (error) {
    console.error("Cashfree payment verification failed:", error.response?.data || error.message);
    return res.status(502).json({ success: false, message: "Payment verification could not be completed. Please retry." });
  }
};
