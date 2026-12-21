import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export const api = axios.create({
  baseURL,
  withCredentials: true,
  timeout: 12000,
  headers: {
    'Content-Type': 'application/json',
  },
});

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
