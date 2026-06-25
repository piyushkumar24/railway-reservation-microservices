import api from './api';
import type { LoginRequest, SignupRequest, AuthResponse, User, UpdateUserRequest } from '../types';
import { AxiosError } from 'axios';

function extractErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (data?.error) return data.error;
    if (typeof data === 'string') return data;
    if (error.message) return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    try {
      const res = await api.post<AuthResponse>('/auth/login', credentials);
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  signup: async (data: SignupRequest): Promise<AuthResponse> => {
    try {
      const res = await api.post<AuthResponse>('/auth/signup', data);
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  getCurrentUser: async (): Promise<User> => {
    try {
      const res = await api.get<User>('/auth/me');
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  getUserById: async (id: number): Promise<User> => {
    try {
      const res = await api.get<User>(`/auth/user/${id}`);
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  updateUser: async (id: number, data: UpdateUserRequest): Promise<AuthResponse> => {
    try {
      const res = await api.put<AuthResponse>(`/auth/user/${id}`, data);
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },
};
