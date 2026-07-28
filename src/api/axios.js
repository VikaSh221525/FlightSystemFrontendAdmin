import axios from "axios";
import { useAuthStore } from "../store/authStore";

const AUTH_URL   = import.meta.env.VITE_AUTH_URL   || "http://localhost:3001";
const FLIGHT_URL = import.meta.env.VITE_FLIGHT_URL || "http://localhost:3002";
const BOOKING_URL= import.meta.env.VITE_BOOKING_URL|| "http://localhost:3004";
const PAYMENT_URL= import.meta.env.VITE_PAYMENT_URL|| "http://localhost:3005";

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
      if (error.response?.status === 401 && !original._retry) {
        original._retry = true;
        try {
          const { data } = await axios.post(
            `${AUTH_URL}/api/auth/refresh`,
            {},
            { withCredentials: true }
          );
          useAuthStore.getState().setAccessToken(data.data.accessToken);
          original.headers.Authorization = `Bearer ${data.data.accessToken}`;
          return instance(original);
        } catch {
          useAuthStore.getState().logout();
          window.location.href = "/login";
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
