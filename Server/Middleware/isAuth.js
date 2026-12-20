import { db } from "../Configs/firebase.js";

export const isAuth = async (req, res, next) => {
  try {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7) : null;
    if (!token) {
      return res.status(401).json({ message: "Authentication required." });
    }

    const { data, error } = await db.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({ message: "Invalid or expired session." });
    }

    req.userId = data.user.id;
    req.authUser = data.user;
    next();
  } catch (error) {
    console.error("Supabase auth verification failed:", error.message);
    return res.status(401).json({ message: "Authentication failed." });
  }
};