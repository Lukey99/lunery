import axios from "axios";
import * as SecureStore from "expo-secure-store";

const API_BASE_URL = "http://localhost:3000";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const EXCLUDED_ROUTES = ["/login", "/register"];

apiClient.interceptors.request.use(
  async (config) => {
    if (EXCLUDED_ROUTES.some((route) => config.url?.includes(route))) {
      return config;
    }

    const token = await SecureStore.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    console.log(
      "🟢 [RESPONSE]",
      response.status,
      response.config.url,
      response.data
    );
    return response;
  },
  (error) => {
    console.log(
      "🔴 [ERROR]",
      error.response?.status,
      error.config?.url,
      error.response?.data
    );
    return Promise.reject(error);
  }
);

export default apiClient;
