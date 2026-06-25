import { describe, it, expect, beforeEach, vi } from 'vitest';
import { renderHook, act, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import { authService } from '../services/authService';

vi.mock('../services/authService', () => ({
    authService: {
        getCurrentUser: vi.fn(),
        login: vi.fn(),
    },
}));

const wrapper = ({ children }: { children: ReactNode }) => (
    <BrowserRouter>
        <AuthProvider>{children}</AuthProvider>
    </BrowserRouter>
);

const mockUser = {
    id: 1,
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    phoneNumber: '1234567890',
    role: 'user',
};

describe('AuthContext', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        localStorage.clear();
        vi.mocked(authService.getCurrentUser).mockReset();
    });

    describe('Initial State', () => {
        it('should have correct initial values', async () => {
            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isLoading).toBe(false);
            });

            expect(result.current.user).toBeNull();
            expect(result.current.token).toBeNull();
            expect(result.current.isAuthenticated).toBe(false);
        });

        it('should load stored token and user on mount', async () => {
            const token = 'test-token-123';
            localStorage.setItem('rr_token', token);
            localStorage.setItem('rr_user', JSON.stringify(mockUser));

            vi.mocked(authService.getCurrentUser).mockResolvedValue(mockUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isLoading).toBe(false);
            });

            expect(result.current.token).toBe(token);
            expect(result.current.user).toEqual(mockUser);
            expect(result.current.isAuthenticated).toBe(true);
        });
    });

    describe('Authentication', () => {
        it('should set isAuthenticated to true when user is logged in', async () => {
            const token = 'test-token-123';
            localStorage.setItem('rr_token', token);
            localStorage.setItem('rr_user', JSON.stringify(mockUser));

            vi.mocked(authService.getCurrentUser).mockResolvedValue(mockUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isAuthenticated).toBe(true);
            });
        });

        it('should set isAuthenticated to false when not logged in', async () => {
            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isLoading).toBe(false);
            });

            expect(result.current.isAuthenticated).toBe(false);
        });
    });

    describe('Admin Role', () => {
        it('should identify admin user correctly', async () => {
            const adminUser = { ...mockUser, email: 'admin@gmail.com' };
            localStorage.setItem('rr_token', 'test-token');
            localStorage.setItem('rr_user', JSON.stringify(adminUser));

            vi.mocked(authService.getCurrentUser).mockResolvedValue(adminUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isAdmin).toBe(true);
            });
        });

        it('should not identify non-admin user as admin', async () => {
            localStorage.setItem('rr_token', 'test-token');
            localStorage.setItem('rr_user', JSON.stringify(mockUser));

            vi.mocked(authService.getCurrentUser).mockResolvedValue(mockUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isAdmin).toBe(false);
            });
        });
    });

    describe('Login Functionality', () => {
        it('should set token and user on successful login', async () => {
            const token = 'new-token-123';

            vi.mocked(authService.getCurrentUser).mockResolvedValue(mockUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await act(async () => {
                await result.current.login(token);
            });

            expect(localStorage.getItem('rr_token')).toBe(token);
            expect(result.current.user).toEqual(mockUser);
            expect(result.current.isAuthenticated).toBe(true);
        });

        it('should clear token on failed login', async () => {
            vi.mocked(authService.getCurrentUser).mockRejectedValue(new Error('Failed to fetch user'));

            const { result } = renderHook(() => useAuth(), { wrapper });

            await act(async () => {
                try {
                    await result.current.login('invalid-token');
                } catch {
                    // Expected error
                }
            });

            expect(localStorage.getItem('rr_token')).toBeNull();
        });
    });

    describe('Logout Functionality', () => {
        it('should clear all auth data on logout', async () => {
            localStorage.setItem('rr_token', 'test-token');
            localStorage.setItem('rr_user', JSON.stringify(mockUser));

            vi.mocked(authService.getCurrentUser).mockResolvedValue(mockUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isAuthenticated).toBe(true);
            });

            act(() => {
                result.current.logout();
            });

            expect(localStorage.getItem('rr_token')).toBeNull();
            expect(localStorage.getItem('rr_user')).toBeNull();
            expect(result.current.user).toBeNull();
            expect(result.current.isAuthenticated).toBe(false);
        });
    });

    describe('Refresh User', () => {
        it('should refresh user data', async () => {
            const initialUser = { ...mockUser, firstName: 'Old' };
            const updatedUser = { ...mockUser, firstName: 'New' };

            localStorage.setItem('rr_token', 'test-token');
            localStorage.setItem('rr_user', JSON.stringify(initialUser));

            vi.mocked(authService.getCurrentUser).mockResolvedValue(initialUser);

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.user?.firstName).toBe('Old');
            });

            vi.mocked(authService.getCurrentUser).mockResolvedValue(updatedUser);

            await act(async () => {
                await result.current.refreshUser();
            });

            expect(result.current.user?.firstName).toBe('New');
        });
    });

    describe('Error Handling', () => {
        it('should handle fetch user error gracefully', async () => {
            localStorage.setItem('rr_token', 'invalid-token');

            vi.mocked(authService.getCurrentUser).mockRejectedValue(
                new Error('Unauthorized')
            );

            const { result } = renderHook(() => useAuth(), { wrapper });

            await waitFor(() => {
                expect(result.current.isLoading).toBe(false);
            });

            expect(result.current.user).toBeNull();
            expect(localStorage.getItem('rr_token')).toBeNull();
        });
    });
});
