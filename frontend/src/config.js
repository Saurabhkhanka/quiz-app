const getApiUrl = () => {
  // 1. Check if Vite environment variable is set (used during production build)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL;
  }
  // 2. Fallback to current browser hostname on port 5009 (local dev / Docker)
  const hostname = typeof window !== 'undefined' ? window.location.hostname : 'localhost';
  return `http://${hostname}:5009`;
};

export const API_URL = getApiUrl();
export const API_BASE = `${API_URL}/api/quiz`;
export const AUTH_BASE = `${API_URL}/api/auth`;
