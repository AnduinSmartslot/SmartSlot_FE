import axios from "axios";
import { clearSession, getAccessToken, getRefreshToken, saveSession, getStoredUser } from "./storage";

const client = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5265",
  headers: {
    Accept: "application/json",
  },
});

client.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let refreshPromise = null;

async function refreshSession() {
  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    throw new Error("Missing refresh token.");
  }

  const response = await axios.post(
    `${client.defaults.baseURL}/api/auth/refresh`,
    { refreshToken },
  );
  const data = response.data?.data;
  const user = data.user || getStoredUser();
  saveSession(data.accessToken, data.refreshToken, user);
  return data.accessToken;
}

client.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;
    const url = original?.url || "";
    const isAuthCall = url.includes("/api/auth/login") || url.includes("/api/auth/refresh");

    if (error.response?.status === 401 && original && !original._retry && !isAuthCall) {
      original._retry = true;
      try {
        refreshPromise ??= refreshSession().finally(() => {
          refreshPromise = null;
        });
        const accessToken = await refreshPromise;
        original.headers.Authorization = `Bearer ${accessToken}`;
        return client(original);
      } catch {
        clearSession();
        if (!window.location.pathname.startsWith("/login")) {
          window.location.assign("/login");
        }
      }
    }

    return Promise.reject(error);
  },
);

export function getErrorMessage(error, fallback = "Request failed.") {
  const data = error?.response?.data;
  if (typeof data?.message === "string" && data.message) {
    return data.message;
  }

  if (data?.errors && typeof data.errors === "object") {
    const messages = Object.values(data.errors).flat().filter(Boolean);
    if (messages.length > 0) {
      return messages.join(" ");
    }
  }

  if (typeof data?.title === "string" && data.title) {
    return data.title;
  }

  return error?.message || fallback;
}

export default client;
