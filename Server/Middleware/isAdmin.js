export const isAdmin = (req, res, next) => {
  const adminId = process.env.ADMIN_USER_ID;
  if (!adminId || req.userId !== adminId) return res.status(403).json({ message: "Administrator access required" });
  return next();
};
