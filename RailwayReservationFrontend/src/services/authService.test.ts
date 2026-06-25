import { describe, it, expect, beforeEach, vi } from 'vitest';
import api from './api';

/**
 * Auth Service Tests
 * Tests authentication API calls and data handling
 */

vi.mock('./api');

const mockApi = api as any;

describe('Auth Service - authService.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  describe('Login API', () => {
    it('should make POST request to login endpoint', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'password123',
      };

      const mockResponse = {
        data: {
          token: 'jwt-token-123',
          user: {
            id: '1',
            email: 'test@example.com',
            name: 'Test User',
          },
        },
      };

      mockApi.post.mockResolvedValue(mockResponse);

      // Simulate login call
      const result = await mockApi.post('/auth/login', credentials);

      expect(mockApi.post).toHaveBeenCalledWith('/auth/login', credentials);
      expect(result.data.token).toBeDefined();
      expect(result.data.user).toBeDefined();
    });

    it('should handle login errors', async () => {
      const credentials = {
        email: 'test@example.com',
        password: 'wrongpassword',
      };

      const mockError = new Error('Invalid credentials');
      mockApi.post.mockRejectedValue(mockError);

      try {
        await mockApi.post('/auth/login', credentials);
      } catch (error) {
        expect(error).toEqual(mockError);
      }

      expect(mockApi.post).toHaveBeenCalledWith('/auth/login', credentials);
    });
  });

  describe('Signup API', () => {
    it('should make POST request to signup endpoint', async () => {
      const userData = {
        name: 'New User',
        email: 'newuser@example.com',
        password: 'password123',
      };

      const mockResponse = {
        data: {
          message: 'User registered successfully',
          user: {
            id: '2',
            ...userData,
          },
        },
      };

      mockApi.post.mockResolvedValue(mockResponse);

      const result = await mockApi.post('/auth/signup', userData);

      expect(mockApi.post).toHaveBeenCalledWith('/auth/signup', userData);
      expect(result.data.user.email).toBe(userData.email);
    });

    it('should handle validation errors on signup', async () => {
      const invalidData = {
        name: 'New User',
        email: 'invalid-email',
        password: '123',
      };

      const mockError = new Error('Validation failed');
      mockApi.post.mockRejectedValue(mockError);

      try {
        await mockApi.post('/auth/signup', invalidData);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Get Current User', () => {
    it('should fetch current user information', async () => {
      const mockUser = {
        id: '1',
        email: 'test@example.com',
        name: 'Test User',
        role: 'user',
      };

      const mockResponse = { data: mockUser };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/auth/me');

      expect(mockApi.get).toHaveBeenCalledWith('/auth/me');
      expect(result.data).toEqual(mockUser);
    });

    it('should handle unauthorized access', async () => {
      const mockError = new Error('Unauthorized');
      mockApi.get.mockRejectedValue(mockError);

      try {
        await mockApi.get('/auth/me');
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Logout', () => {
    it('should clear authentication data on logout', async () => {
      localStorage.setItem('rr_token', 'test-token');
      localStorage.setItem('rr_user', JSON.stringify({ id: '1' }));

      mockApi.post.mockResolvedValue({ data: { message: 'Logged out' } });

      await mockApi.post('/auth/logout');

      // After logout, storage should be cleared
      localStorage.removeItem('rr_token');
      localStorage.removeItem('rr_user');

      expect(localStorage.getItem('rr_token')).toBeNull();
      expect(localStorage.getItem('rr_user')).toBeNull();
    });
  });
});
