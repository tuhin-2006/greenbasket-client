import axios, { type InternalAxiosRequestConfig } from 'axios';
import { useAuthStore } from '@/stores/authStore';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach Bearer token alongside HTTP-only cookies so cross-origin Vercel deploys always stay authenticated
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let isRefreshing = false;

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const url = original?.url || '';

    const shouldSkipRefresh =
      !original ||
      original._retry ||
      url.includes('/auth/login') ||
      url.includes('/auth/register') ||
      url.includes('/auth/refresh') ||
      url.includes('/auth/google') ||
      url.includes('/auth/logout');

    if (error.response?.status === 401 && !shouldSkipRefresh && !isRefreshing) {
      original._retry = true;
      isRefreshing = true;
      try {
        const storedRefresh = useAuthStore.getState().refreshToken;
        const refreshRes = await api.post<{ accessToken?: string; refreshToken?: string }>(
          '/auth/refresh',
          storedRefresh ? { refreshToken: storedRefresh } : {},
        );
        if (refreshRes.data?.accessToken) {
          const currentUser = useAuthStore.getState().user;
          if (currentUser) {
            useAuthStore
              .getState()
              .setAuth(
                currentUser,
                refreshRes.data.accessToken,
                refreshRes.data.refreshToken ?? storedRefresh,
              );
          } else {
            useAuthStore.setState({
              accessToken: refreshRes.data.accessToken,
              refreshToken: refreshRes.data.refreshToken ?? storedRefresh,
            });
          }
        }
        isRefreshing = false;
        return api(original);
      } catch {
        isRefreshing = false;
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const serverMessage = error.response?.data?.message;
    if (typeof serverMessage === 'string' && serverMessage.trim()) {
      return serverMessage;
    }
    if (error.code === 'ERR_NETWORK') {
      return 'Unable to reach the GreenBasket API right now.';
    }
    return error.message || 'Something went wrong while fetching data.';
  }
  if (error instanceof Error) return error.message;
  return 'Unexpected error occurred.';
}
