import { describe, it, expect, beforeEach, vi } from 'vitest';
import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';

// Create a mock instance with vi.fn() for methods
const mockAxiosInstance = {
    interceptors: {
        request: { use: vi.fn() },
        response: { use: vi.fn() },
    },
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    delete: vi.fn(),
};

// Mock axios BEFORE importing the api module
vi.mock('axios', () => {
    return {
        default: {
            create: vi.fn(() => mockAxiosInstance),
        },
    };
});

describe('API Service', () => {
    let api: any;

    beforeEach(async () => {
        vi.clearAllMocks();
        localStorage.clear();
        
        // We need to re-import the module to trigger axios.create() again
        // after clearing mocks, so we reset modules.
        vi.resetModules();
        const apiModule = await import('./api');
        api = apiModule.default;
    });

    describe('API Configuration', () => {
        it('should create axios instance with correct base URL', () => {
            expect(axios.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    baseURL: '/api/v1',
                })
            );
        });

        it('should set correct default headers', () => {
            expect(axios.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    headers: {
                        'Content-Type': 'application/json',
                    },
                })
            );
        });

        it('should set timeout to 10 seconds', () => {
            expect(axios.create).toHaveBeenCalledWith(
                expect.objectContaining({
                    timeout: 10000,
                })
            );
        });
    });

    describe('Request Interceptor', () => {
        it('should attach JWT token to requests when available', () => {
            const token = 'test-token-123';
            localStorage.setItem('rr_token', token);

            const requestInterceptorUse = mockAxiosInstance.interceptors.request.use;
            expect(requestInterceptorUse).toHaveBeenCalled();
            
            const requestCallback = requestInterceptorUse.mock.calls[0][0];
            const config = { headers: {} } as InternalAxiosRequestConfig;
            
            const result = requestCallback(config);
            
            expect(result.headers['Authorization']).toBe(`Bearer ${token}`);
        });

        it('should not attach token when not available', () => {
            localStorage.clear();

            const requestInterceptorUse = mockAxiosInstance.interceptors.request.use;
            expect(requestInterceptorUse).toHaveBeenCalled();
            
            const requestCallback = requestInterceptorUse.mock.calls[0][0];
            const config = { headers: {} } as InternalAxiosRequestConfig;
            
            const result = requestCallback(config);
            
            expect(result.headers['Authorization']).toBeUndefined();
        });

        it('should handle request errors', async () => {
            const requestInterceptorUse = mockAxiosInstance.interceptors.request.use;
            const errorCallback = requestInterceptorUse.mock.calls[0][1];
            
            const error = new Error('Test error');
            await expect(errorCallback(error)).rejects.toThrow('Test error');
        });
    });

    describe('Response Interceptor', () => {
        it('should handle successful responses', () => {
            const responseInterceptorUse = mockAxiosInstance.interceptors.response.use;
            expect(responseInterceptorUse).toHaveBeenCalled();
            
            const responseCallback = responseInterceptorUse.mock.calls[0][0];
            const mockResponse = { data: 'test' };
            
            expect(responseCallback(mockResponse)).toBe(mockResponse);
        });

        it('should handle 401 errors by clearing auth data', async () => {
            // Mock window.location
            const originalLocation = window.location;
            Object.defineProperty(window, 'location', {
                value: { href: '' },
                writable: true,
            });

            const responseInterceptorUse = mockAxiosInstance.interceptors.response.use;
            const error: AxiosError = {
                response: {
                    status: 401,
                },
            } as any;

            localStorage.setItem('rr_token', 'test-token');
            localStorage.setItem('rr_user', JSON.stringify({ id: '1' }));

            const errorHandler = responseInterceptorUse.mock.calls[0][1];
            
            await expect(errorHandler(error)).rejects.toEqual(error);

            // After 401, auth data should be cleared
            expect(localStorage.getItem('rr_token')).toBeNull();
            expect(localStorage.getItem('rr_user')).toBeNull();
            expect(window.location.href).toBe('/login');

            // Restore window.location
            Object.defineProperty(window, 'location', {
                value: originalLocation,
                writable: true,
            });
        });

        it('should handle non-401 errors without clearing auth', async () => {
            const responseInterceptorUse = mockAxiosInstance.interceptors.response.use;
            const error: AxiosError = {
                response: {
                    status: 500,
                },
            } as any;

            localStorage.setItem('rr_token', 'test-token');

            const errorHandler = responseInterceptorUse.mock.calls[0][1];
            
            await expect(errorHandler(error)).rejects.toEqual(error);

            expect(localStorage.getItem('rr_token')).toBe('test-token');
        });
    });
});
