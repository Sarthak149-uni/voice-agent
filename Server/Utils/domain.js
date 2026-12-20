const parseDomain = (value) => {
  if (typeof value !== "string" || !value.trim()) return null;
  const candidate = value.trim();
  try {
    const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password ||
        url.pathname !== "/" || url.search || url.hash) return null;
    return url.host.toLowerCase();
  } catch {
    return null;
  }
};

export const normalizeAllowedDomain = (value) => parseDomain(value);

export const isOriginAllowed = (origin, allowedDomains = []) => {
  if (!Array.isArray(allowedDomains) || allowedDomains.length === 0) return true;
  if (typeof origin !== "string" || !origin) return false;
  try {
    const url = new URL(origin);
    return ["http:", "https:"].includes(url.protocol) &&
      allowedDomains.includes(url.host.toLowerCase());
  } catch {
    return false;
  }
};

export const isSafeSitePath = (path) =>
  typeof path === "string" &&
  path.startsWith("/") &&
  !path.startsWith("//") &&
  !path.includes("\\") &&
  !/[\u0000-\u001f]/.test(path);
