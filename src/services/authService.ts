import { api } from '@/services/api';
import { useAuthStore } from '@/stores/authStore';
import type { AuthUser } from '@/types';
import type { LoginFormValues, RegisterFormValues } from '@/schemas/auth.schema';

interface AuthResponse {
  success: boolean;
  message?: string;
  user: AuthUser;
  accessToken?: string;
  refreshToken?: string;
}

export const authService = {
  async register(payload: RegisterFormValues) {
    const { data } = await api.post<AuthResponse>('/auth/register', payload);
    return data;
  },

  async login(payload: LoginFormValues) {
    const { data } = await api.post<AuthResponse>('/auth/login', payload);
    return data;
  },

  async googleLogin(credential: string) {
    const { data } = await api.post<AuthResponse>('/auth/google', { credential });
    return data;
  },

  async logout() {
    const refreshToken = useAuthStore.getState().refreshToken;
    const { data } = await api.post<{ success: boolean; message?: string }>('/auth/logout', {
      ...(refreshToken ? { refreshToken } : {}),
    });
    return data;
  },

  async getMe() {
    const { data } = await api.get<{ success: boolean; user: AuthUser }>('/auth/me');
    return data.user;
  },

  async forgotPassword(email: string) {
    const { data } = await api.post<{
      success: boolean;
      message: string;
      devResetToken?: string;
    }>('/auth/forgot-password', { email });
    return data;
  },

  async resetPassword(token: string, password: string) {
    const { data } = await api.post<{ success: boolean; message: string }>('/auth/reset-password', {
      token,
      password,
    });
    return data;
  },
};
