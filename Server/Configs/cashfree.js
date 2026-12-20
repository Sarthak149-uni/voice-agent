import { Cashfree, CFEnvironment } from "cashfree-pg";

export const getCashfreeClient = () => {
  const clientId = process.env.CASHFREE_APP_ID;
  const clientSecret = process.env.CASHFREE_SECRET_KEY;
  if (!clientId || !clientSecret) {
    throw new Error("Cashfree credentials are not configured");
  }

  const environment = process.env.CASHFREE_ENVIRONMENT === "PRODUCTION"
    ? CFEnvironment.PRODUCTION
    : CFEnvironment.SANDBOX;

  // Disable optional SDK error analytics; application logs remain server-side.
  return new Cashfree(environment, clientId, clientSecret, undefined, undefined, undefined, false);
};
