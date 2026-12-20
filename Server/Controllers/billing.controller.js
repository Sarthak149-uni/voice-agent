// Cashfree checkout remains intentionally disabled until sandbox credentials
// and end-to-end payment verification are configured.
export const createOrder = async (_req, res) => res.status(503).json({
  success: false,
  message: "Payment gateway is temporarily unavailable. Please try again later.",
});

export const verifyBilling = async (_req, res) => res.status(503).json({
  success: false,
  message: "Payment gateway is temporarily unavailable. Please try again later.",
});
