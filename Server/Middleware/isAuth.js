import { db } from "../Configs/supabase.js";

/**
 * Authenticate dashboard API requests using a Supabase access token.
 * The browser sends: Authorization: Bearer <access_token>
 */
export const isAuth = async (req, res, next) => {
  const authorization = req.headers.authorization || "";
  const match = authorization.match(/^Bearer\s+(.+)$/i);

  if (!match) {
    return res.status(401).json({ message: "Authentication required" });
  }

  try {
    const { data, error } = await db.auth.getUser(match[1]);

    if (error || !data?.user) {
      return res.status(401).json({ message: "Invalid or expired session" });
    }

    req.authUser = data.user;
    req.userId = data.user.id;
    return next();
  } catch (error) {
    console.error("Authentication verification failed:", error.message);
    return res.status(401).json({ message: "Unable to verify session" });
  }
};
