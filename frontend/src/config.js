if (!import.meta.env.VITE_API_URL) {
  console.warn("⚠️ WARNING: VITE_API_URL is not set in environment. Defaulting API base URL to http://localhost:5000. Ensure VITE_API_URL is configured in production!");
}

export const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
