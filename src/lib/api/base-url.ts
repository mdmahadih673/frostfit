const productionBackendUrl = "https://frostfit-backend.vercel.app";
const configuredBackendUrl = process.env.NEXT_PUBLIC_BACKEND_URL?.trim().replace(/\/+$/, "");
const configuredUrlIsLocal = Boolean(configuredBackendUrl && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/i.test(configuredBackendUrl));

export const API_BASE_URL = configuredBackendUrl && !(process.env.NODE_ENV === "production" && configuredUrlIsLocal)
  ? configuredBackendUrl
  : productionBackendUrl;
