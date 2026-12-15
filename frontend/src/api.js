import axios from "axios";

const BASE_URL =
  "https://pg-managment-system-7f77.onrender.com/api";

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Add access token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (callback) => {
  refreshSubscribers.push(callback);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((callback) => callback(token));
  refreshSubscribers = [];
};

const onRefreshFailed = () => {
  refreshSubscribers.forEach((callback) => callback(null));
  refreshSubscribers = [];
};

// Automatic token refresh
API.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!error.response || error.response.status !== 401) {
      return Promise.reject(error);
    }

    const url = originalRequest?.url || "";

    // Do not refresh on login, registration or logout errors
    const excludedUrls = [
      "/auth/login",
      "/auth/super-admin-login",
      "/auth/register",
      "/auth/refresh",
      "/auth/logout",
    ];

    if (
      excludedUrls.some((excludedUrl) =>
        url.includes(excludedUrl)
      ) ||
      !originalRequest ||
      originalRequest._retry
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        subscribeTokenRefresh((token) => {
          if (!token) {
            reject(error);
            return;
          }

          originalRequest.headers =
            originalRequest.headers || {};

          originalRequest.headers.Authorization =
            `Bearer ${token}`;

          resolve(API(originalRequest));
        });
      });
    }

    isRefreshing = true;

    try {
      const response = await axios.post(
        '${BASE_URL}/auth/refresh',
        {},
        { withCredentials: true }
      );

      const newToken = response.data.token;

      localStorage.setItem("token", newToken);

      onRefreshed(newToken);

      originalRequest.headers =
        originalRequest.headers || {};

      originalRequest.headers.Authorization =
        `Bearer ${newToken}`;

      return API(originalRequest);

    } catch (refreshError) {
      onRefreshFailed();

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      return Promise.reject(refreshError);

    } finally {
      isRefreshing = false;
    }
  }
);

export default API;