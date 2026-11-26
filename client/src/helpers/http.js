import axios from "axios";
import { showError } from "./alert";

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("access_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

http.interceptors.response.use(
  (response) => response,
  async (err) => {
    // A stored token was rejected (expired, or the user is gone after the daily demo reset).
    // A 401 without a token is a wrong login and is left to the page.
    if (err.response?.status === 401 && localStorage.getItem("access_token")) {
      localStorage.clear();
      await showError(err);
      window.location.href = "/login";
      // Never settles, so the caller does not show a second error before the page reloads.
      return new Promise(() => {});
    }
    return Promise.reject(err);
  }
);

export default http;
