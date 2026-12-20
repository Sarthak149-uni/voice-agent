import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Initialize Firebase Admin SDK from deployment secrets.
let firebaseApp;
if (getApps().length) {
  firebaseApp = getApps()[0];
} else if (process.env.FIREBASE_SERVICE_ACCOUNT_KEY) {
  const serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY);
  firebaseApp = initializeApp({ credential: cert(serviceAccount) });
} else {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error("Firebase Admin credentials are not configured");
  }

  firebaseApp = initializeApp({
    credential: cert({ projectId, clientEmail, privateKey }),
  });
}

export const db = getFirestore(firebaseApp);
export const firebaseAuth = getAuth(firebaseApp);

export const docToUser = (doc) => {
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
};

export const docToUserSafe = (doc) => {
  const user = docToUser(doc);
  if (!user) return null;
  const geminiConfigured = Boolean(user.geminiApiKey);
  delete user.geminiApiKey;
  return { ...user, geminiConfigured };
};

export const toSafeUser = (user) => {
  if (!user) return null;
  const { geminiApiKey, ...safe } = user;
  return { ...safe, geminiConfigured: Boolean(geminiApiKey) };
};
