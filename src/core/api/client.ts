import axios, { AxiosError } from "axios";
import { toast } from "sonner";

export const API_BASE_URL =
  (import.meta as any).env?.VITE_API_BASE_URL || "https://7-creepe.runasp.net";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

const TOKEN_KEY = "sc_token";

export const getToken = () =>
  typeof window === "undefined" ? null : localStorage.getItem(TOKEN_KEY);
export const setToken = (t: string | null) => {
  if (typeof window === "undefined") return;
  if (t) localStorage.setItem(TOKEN_KEY, t);
  else localStorage.removeItem(TOKEN_KEY);
};

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const lang = typeof window !== "undefined" ? localStorage.getItem("i18nextLng") : null;
  if (lang) config.headers["Accept-Language"] = lang;
  return config;
});

api.interceptors.response.use(
  (r) => r,
  (error: AxiosError<any>) => {
    if (error.response?.status === 401) {
      setToken(null);
      if (typeof window !== "undefined" && !location.pathname.startsWith("/login")) {
        toast.error("Session expired. Please login again.");
      }
    } else if (error.response && error.response.status >= 500) {
      toast.error("Server error. Please try again.");
    }
    return Promise.reject(error);
  }
);
