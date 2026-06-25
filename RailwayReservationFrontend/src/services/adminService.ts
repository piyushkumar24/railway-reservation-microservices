/**
 * Admin Service
 * Uses UserService (port 8081) for user management actions:
 * - Get all users (via multiple getUserById calls — no getAllUsers endpoint exists)
 * - Update user (PUT /auth/user/{id})
 * - Delete user — UserService has no delete endpoint; we handle gracefully
 * 
 * For stats, we aggregate from local data and the reservation/payment services.
 */
import api from './api';
import type { User, UpdateUserRequest } from '../types';
import { AxiosError } from 'axios';

function extractError(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (typeof data === 'string' && data.length < 200) return data;
    if (error.message) return error.message;
  }
  return 'Admin operation failed.';
}

export const adminService = {
  /** Get user by ID */
  getUserById: async (id: number): Promise<User> => {
    try {
      const res = await api.get<User>(`/auth/user/${id}`);
      return res.data;
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** Update user — PUT /auth/user/{id} */
  updateUser: async (id: number, data: UpdateUserRequest): Promise<void> => {
    try {
      await api.put(`/auth/user/${id}`, data);
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** Fetch a range of users by probing IDs 1..maxId */
  fetchUsers: async (maxId = 50): Promise<User[]> => {
    const promises: Promise<User | null>[] = [];
    for (let i = 1; i <= maxId; i++) {
      promises.push(
        api.get<User>(`/auth/user/${i}`)
          .then(r => r.data)
          .catch(() => null)
      );
    }
    const results = await Promise.all(promises);
    return results.filter((u): u is User => u !== null);
  },
};
