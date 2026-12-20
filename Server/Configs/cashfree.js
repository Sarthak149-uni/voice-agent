import { Cashfree, CFEnvironment } from "cashfree-pg";

export const getCashfreeEnvironment = () => {
  const configured = (process.env.CASHFREE_ENVIRONMENT || "SANDBOX").toUpperCase();
  if (!["SANDBOX", "PRODUCTION"].includes(configured)) {
    throw new Error("CASHFREE_ENVIRONMENT must be SANDBOX or PRODUCTION");
  }
  return configured;
};

export const getCashfreeClient = () => {
  const clientId = process.env.CASHFREE_APP_ID;
  const clientSecret = process.env.CASHFREE_SECRET_KEY;
  if (!clientId || !clientSecret) {
    throw new Error("Cashfree credentials are not configured");
  }

  const environment = getCashfreeEnvironment() === "PRODUCTION"
    ? CFEnvironment.PRODUCTION
    : CFEnvironment.SANDBOX;

  return new Cashfree(environment, clientId, clientSecret, undefined, undefined, undefined, false);
};
