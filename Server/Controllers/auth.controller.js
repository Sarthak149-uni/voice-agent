export const logOut = async (_req, res) => {
  // Supabase sessions are revoked by the browser SDK. This endpoint remains
  // for backwards-compatible clients and intentionally holds no auth cookie.
  return res.status(200).json({ message: "Logged out successfully" });
};