const normalizeOrigin = (value) => (value || "").trim().replace(/\/+$/, "");

const DEPLOY_API_ORIGIN = "https://vanurtech-solar-backend-n5q8.onrender.com";

const resolveApiOrigin = () => {
  if (typeof window !== "undefined") {
    const storageUrl = localStorage.getItem("API_URL") || localStorage.getItem("REACT_APP_API_URL");
    if (storageUrl) return storageUrl;
  }
  const envUrl = process.env.REACT_APP_API_URL;
  if (envUrl) return envUrl;
  return DEPLOY_API_ORIGIN;
};

export const API_ORIGIN = normalizeOrigin(resolveApiOrigin());

const envLegacyOrigins = (process.env.REACT_APP_LEGACY_API_ORIGINS || "")
  .split(",")
  .map((item) => normalizeOrigin(item))
  .filter(Boolean);

export const LEGACY_API_ORIGINS = Array.from(
  new Set([DEPLOY_API_ORIGIN, ...envLegacyOrigins])
);

export const KNOWN_API_HOSTS = new Set(
  [API_ORIGIN, ...LEGACY_API_ORIGINS]
    .map((origin) => {
      try {
        return new URL(origin).hostname;
      } catch {
        return "";
      }
    })
    .filter(Boolean)
);

export const API_BASE_URL = `${API_ORIGIN}/api/v1`;

export const buildApiUrl = (endpoint = "") => {
  const normalizedEndpoint = endpoint.startsWith("/") ? endpoint : `/${endpoint}`;
  return `${API_BASE_URL}${normalizedEndpoint}`;
};
