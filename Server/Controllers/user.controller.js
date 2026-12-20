import { encrypt } from "../Configs/encryption.js";
import { db, toSafeUser } from "../Configs/firebase.js";
import { normalizeAllowedDomain } from "../Utils/domain.js";

const textField = (value, maxLength) =>
  typeof value === "string" ? value.trim().slice(0, maxLength) : "";

export const getCurrentUser = async (req, res) => {
  try {
    const doc = await db.collection("users").doc(req.userId).get();
    if (!doc.exists) {
      return res.status(404).json({ message: "User not found" });
    }
    const currentUser = { id: doc.id, ...doc.data() };
    if (currentUser.plan === "pro" && currentUser.proExpiresAt &&
        new Date(currentUser.proExpiresAt).getTime() <= Date.now()) {
      currentUser.plan = "free";
      currentUser.proExpiresAt = null;
      await doc.ref.update({
        plan: "free",
        proExpiresAt: null,
        updatedAt: new Date().toISOString(),
      });
    }
    return res.status(200).json(toSafeUser(currentUser));
  } catch (error) {
    console.error("getCurrentUser error:", error.message);
    return res.status(500).json({ message: "Failed to fetch user data" });
  }
};

export const saveAssistant = async (req, res) => {
  try {
    const body = req.body || {};
    const assistantName = textField(body.assistantName, 50);
    const businessName = textField(body.businessName, 120);
    const businessType = textField(body.businessType, 80);
    const businessDescription = textField(body.businessDescription, 2000);
    const tone = ["friendly", "professional", "sales"].includes(body.tone) ? body.tone : "friendly";
    const theme = ["dark", "light", "glass", "neon"].includes(body.theme) ? body.theme : "dark";

    if (!assistantName || !businessName || !businessType || !businessDescription) {
      return res.status(400).json({ message: "Complete all required business fields" });
    }

    if (!Array.isArray(body.pages) || body.pages.length > 25) {
      return res.status(400).json({ message: "Pages must be an array with no more than 25 entries" });
    }

    const incomingDomains = body.allowedDomains === undefined
      ? []
      : body.allowedDomains;
    if (!Array.isArray(incomingDomains) || incomingDomains.length > 20) {
      return res.status(400).json({ message: "Add no more than 20 allowed website domains" });
    }
    const allowedDomains = [];
    for (const value of incomingDomains) {
      const domain = normalizeAllowedDomain(value);
      if (!domain) {
        return res.status(400).json({ message: "Enter valid domains only, such as example.com" });
      }
      if (!allowedDomains.includes(domain)) allowedDomains.push(domain);
    }

    const pages = [];
    for (const page of body.pages) {
      const name = textField(page?.name, 60);
      const path = textField(page?.path, 300);
      const keywords = Array.isArray(page?.keywords)
        ? page.keywords.map((keyword) => textField(keyword, 40).toLowerCase()).filter(Boolean).slice(0, 20)
        : [];

      if (!name || !path || !path.startsWith("/") || path.startsWith("//") || path.includes("\\")) {
        return res.status(400).json({ message: "Each page needs a name and a safe site-relative path" });
      }
      pages.push({ name, path, keywords });
    }

    const docRef = db.collection("users").doc(req.userId);
    const doc = await docRef.get();
    if (!doc.exists) {
      return res.status(404).json({ message: "User not found" });
    }

    const updateData = {
      assistantName,
      businessName,
      businessType,
      businessDescription,
      tone,
      theme,
      pages,
      allowedDomains,
      enableVoice: body.enableVoice !== false,
      enableNavigation: body.enableNavigation !== false,
      geminiStatus: doc.data().geminiApiKey ? doc.data().geminiStatus || "active" : "not_configured",
      isSetupComplete: true,
      updatedAt: new Date().toISOString(),
    };

    if (typeof body.geminiApiKey === "string" && body.geminiApiKey.trim()) {
      if (body.geminiApiKey.trim().length > 256) {
        return res.status(400).json({ message: "Gemini API key is too long" });
      }
      try {
        updateData.geminiApiKey = encrypt(body.geminiApiKey.trim());
      } catch (error) {
        console.error("Gemini key encryption is not configured:", error.message);
        return res.status(503).json({ message: "Secure key storage is unavailable. Configure GEMINI_ENCRYPTION_KEY before saving an API key." });
      }
      updateData.geminiStatus = "active";
    }

    await docRef.update(updateData);
    const updatedDoc = await docRef.get();
    return res.status(200).json({
      message: "Assistant saved successfully",
      user: toSafeUser({ id: updatedDoc.id, ...updatedDoc.data() }),
    });
  } catch (error) {
    console.error("saveAssistant error:", error.message);
    return res.status(500).json({ message: "Failed to save assistant" });
  }
};
