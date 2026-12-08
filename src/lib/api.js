import axios from "axios";
import { authClient } from "@/lib/auth";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_BASE_URL ||
    (import.meta.env.DEV
      ? "http://127.0.0.1:8000"
      : "https://codesphere-backend-7g1g.onrender.com"),
});

api.interceptors.request.use(async (config) => {
  if (!authClient) return config;

  const sessionResult = await authClient.getSession();
  if (sessionResult.error) throw sessionResult.error;

  const token = sessionResult.data?.session?.token;
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = "Bearer " + token;
  }

  return config;
});

export default api;


api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    if (status >= 500 && !error.config?.suppressGlobalServerError) {
      const payload = error.response?.data || {};
      const detail = payload.detail || payload.response || error.message || '';
      window.dispatchEvent(
        new CustomEvent('codesphere:server-error', {
          detail: {
            type: status === 504 ? 'Gateway Timeout' : 'Server Error',
            message: payload.error || payload.message || 'The server could not complete your request.',
            detail: typeof detail === 'string' ? detail : JSON.stringify(detail),
            status,
          },
        })
      );
    }
    return Promise.reject(error);
  }
);
