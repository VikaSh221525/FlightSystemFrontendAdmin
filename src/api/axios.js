import axios from "axios";
import { useAuthStore } from "../store/authStore";

const AUTH_URL   = import.meta.env.VITE_AUTH_URL   || "http://localhost:3001";
const FLIGHT_URL = import.meta.env.VITE_FLIGHT_URL || "http://localhost:3002";
const BOOKING_URL= import.meta.env.VITE_BOOKING_URL|| "http://localhost:3004";
const PAYMENT_URL= import.meta.env.VITE_PAYMENT_URL|| "http://localhost:3005";

let isRefreshing = false;
let refreshSubscribers = [];

const subscribeTokenRefresh = (cb) => {
  refreshSubscribers.push(cb);
};

const onRefreshed = (token) => {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
};

const createInstance = (baseURL) => {
  const instance = axios.create({ baseURL, withCredentials: true });

  instance.interceptors.request.use((config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
  });

  instance.interceptors.response.use(
    (res) => res,
    async (error) => {
      const original = error.config;
      const status = error.response?.status;

      // 503 = backend DB/Redis blip — do NOT treat as auth failure, just reject
      if (status === 503) {
        return Promise.reject(error);
      }

      if (status === 401 && !original._retry) {
        original._retry = true;

        if (isRefreshing) {
          return new Promise((resolve) => {
            subscribeTokenRefresh((token) => {
              original.headers.Authorization = `Bearer ${token}`;
              resolve(instance(original));
            });
          });
        }

        isRefreshing = true;

        try {
          const { data } = await axios.post(
            `${AUTH_URL}/api/auth/refresh`,
            {},
            { withCredentials: true }
          );
          const accessToken = data.data.accessToken;
          useAuthStore.getState().setAccessToken(accessToken);
          onRefreshed(accessToken);
          original.headers.Authorization = `Bearer ${accessToken}`;
          return instance(original);
        } catch {
          useAuthStore.getState().logout();
          window.location.href = "/login";
          return Promise.reject(error);
        } finally {
          isRefreshing = false;
        }
      }
      return Promise.reject(error);
    }
  );
  return instance;
};

export const authApi    = createInstance(AUTH_URL);
export const flightApi  = createInstance(FLIGHT_URL);
export const bookingApi = createInstance(BOOKING_URL);
export const paymentApi = createInstance(PAYMENT_URL);
