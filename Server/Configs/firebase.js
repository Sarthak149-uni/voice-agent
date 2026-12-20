import admin from "firebase-admin";

// Initialize Firebase Admin SDK from deployment secrets.
if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  admin.initializeApp({ credential: admin.credential.cert(serviceAccount) });
} else {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are not configured");
  }

  admin.initializeApp({
    credential: admin.credential.cert({ projectId, clientEmail, privateKey }),
  });
}

export const db = admin.firestore();
export const firebaseAuth = admin.auth();

export const docToUser = (doc) => {
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

export const docToUserSafe = (doc) => {
  const user = docToUser(doc);
  if (user) delete user.geminiApiKey;
  return user;
};

export const toSafeUser = (user) => {
  if (!user) return null;
  const { geminiApiKey, ...safe } = user;
  return safe;
};
