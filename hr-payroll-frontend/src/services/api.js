
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8081/api",
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach JWT token to API requests
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    if (error.response?.status === 401 && !requestUrl.endsWith("/auth/login")) {
      ["token", "username", "role", "employeeId"].forEach((key) =>
        sessionStorage.removeItem(key)
      );
      window.dispatchEvent(new Event("hr-session-expired"));
    }
    return Promise.reject(error);
  }
);

export default api;
