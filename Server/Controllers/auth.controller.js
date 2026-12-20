import { genToken } from "../Configs/token.js";
import { db, firebaseAuth, docToUserSafe } from "../Configs/firebase.js";

const isProduction = () => process.env.NODE_ENV === "production";

export const googleAuth = async (req, res) => {
  try {
    const { idToken } = req.body || {};
    if (typeof idToken !== "string" || idToken.length < 20) {
      return res.status(400).json({ message: "A valid Firebase ID token is required" });
    }

    // Never trust a client-supplied name/email as proof of identity.
    const decoded = await firebaseAuth.verifyIdToken(idToken, true);
    const email = typeof decoded.email === "string" ? decoded.email.toLowerCase() : "";
    if (!decoded.uid || !email || decoded.email_verified !== true) {
      return res.status(401).json({ message: "Google account verification failed" });
    }

    const name = (decoded.name || email.split("@")[0]).trim().slice(0, 100);
    let snapshot = await db.collection("users")
      .where("firebaseUid", "==", decoded.uid).limit(1).get();

    // Link existing records by verified email to preserve existing user data.
    if (snapshot.empty) {
      snapshot = await db.collection("users")
        .where("email", "==", email).limit(1).get();
    }

    let userId;
    if (!snapshot.empty) {
      const existing = snapshot.docs[0];
      userId = existing.id;
      await existing.ref.set({
        firebaseUid: decoded.uid,
        email,
        name,
        updatedAt: new Date().toISOString(),
      }, { merge: true });
    } else {
      const newUser = {
        firebaseUid: decoded.uid,
        name,
        email,
        assistantName: "Ellira",
        businessName: "",
        businessType: "",
        businessDescription: "",
        tone: "friendly",
        theme: "dark",
        enableVoice: true,
        pages: [],
        enableNavigation: true,
        geminiApiKey: "",
        geminiStatus: "not_configured",
        totalMessages: 0,
        plan: "free",
        requestLimit: 200,
        proExpiresAt: null,
        isSetupComplete: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      const docRef = await db.collection("users").add(newUser);
      userId = docRef.id;
    }

    const token = await genToken(userId);
    const userDoc = await db.collection("users").doc(userId).get();

    res.cookie("token", token, {
      httpOnly: true,
      secure: isProduction(),
      sameSite: isProduction() ? "none" : "lax",
      maxAge: 7 * 24 * 60 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json(docToUserSafe(userDoc));
  } catch (error) {
    console.error("Google auth error:", error.message);
    return res.status(401).json({ message: "Authentication failed. Please sign in again." });
  }
};

export const logOut = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: isProduction(),
    sameSite: isProduction() ? "none" : "lax",
    path: "/",
  });
  return res.status(200).json({ message: "Logged out successfully" });
};
