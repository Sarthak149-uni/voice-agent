const configuredServerUrl = import.meta.env.VITE_SERVER_URL;

export const ServerUrl = (
  configuredServerUrl ||
  (import.meta.env.DEV ? "http://localhost:8000" : "")
).replace(/\\/+$/, "");

export const CLIENT_URL = (
  import.meta.env.VITE_CLIENT_URL ||
  (typeof window !== "undefined" ? window.location.origin : "")
).replace(/\\/+$/, "");
