import test from "node:test";
import assert from "node:assert/strict";

import { encrypt, decrypt } from "../Configs/encryption.js";
import { Cashfree, CFEnvironment } from "cashfree-pg";

test("Gemini API keys are encrypted and decrypted with authenticated AES-GCM", () => {
  const originalKey = process.env.GEMINI_ENCRYPTION_KEY;
  process.env.GEMINI_ENCRYPTION_KEY = "a".repeat(64);
  try {
    const plaintext = "sample-gemini-api-key-for-test-only";
    const encrypted = encrypt(plaintext);
    assert.notEqual(encrypted, plaintext);
    assert.equal(decrypt(encrypted), plaintext);

    const tampered = encrypted.slice(0, -1) + (encrypted.endsWith("0") ? "1" : "0");
    assert.throws(() => decrypt(tampered));
  } finally {
    if (originalKey === undefined) delete process.env.GEMINI_ENCRYPTION_KEY;
    else process.env.GEMINI_ENCRYPTION_KEY = originalKey;
  }
});

test("Cashfree SDK exposes the order and payment verification methods", () => {
  const client = new Cashfree(
    CFEnvironment.SANDBOX,
    "test-client-id",
    "test-client-secret",
    undefined,
    undefined,
    undefined,
    false
  );
  assert.equal(typeof client.PGCreateOrder, "function");
  assert.equal(typeof client.PGFetchOrder, "function");
  assert.equal(typeof client.PGOrderFetchPayments, "function");
});

test("Firebase Admin modular entrypoints load", async () => {
  const [app, auth, firestore] = await Promise.all([
    import("firebase-admin/app"),
    import("firebase-admin/auth"),
    import("firebase-admin/firestore"),
  ]);
  assert.equal(typeof app.initializeApp, "function");
  assert.equal(typeof app.cert, "function");
  assert.equal(typeof auth.getAuth, "function");
  assert.equal(typeof firestore.getFirestore, "function");
});
