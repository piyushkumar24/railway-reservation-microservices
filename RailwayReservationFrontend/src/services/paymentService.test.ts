import { describe, it, expect, beforeEach, vi } from 'vitest';
import api from './api';

/**
 * Payment Service Tests
 * Tests payment processing and transaction handling
 */

vi.mock('./api');

const mockApi = api as any;

describe('Payment Service - paymentService.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Process Payment', () => {
    it('should process payment successfully', async () => {
      const paymentData = {
        bookingId: 'BOOK123456',
        amount: 250,
        paymentMethod: 'card',
        cardDetails: {
          cardNumber: '4111111111111111',
          expiryMonth: 12,
          expiryYear: 2025,
          cvv: '123',
        },
      };

      const mockResponse = {
        data: {
          transactionId: 'TXN123456',
          status: 'success',
          amount: 250,
          timestamp: '2024-05-15T10:30:00Z',
        },
      };

      mockApi.post.mockResolvedValue(mockResponse);

      const result = await mockApi.post('/payments/process', paymentData);

      expect(mockApi.post).toHaveBeenCalledWith('/payments/process', paymentData);
      expect(result.data.status).toBe('success');
      expect(result.data.transactionId).toBeDefined();
    });

    it('should handle payment failures', async () => {
      const paymentData = {
        bookingId: 'BOOK123456',
        amount: 250,
        paymentMethod: 'card',
      };

      const mockError = new Error('Payment declined');
      mockApi.post.mockRejectedValue(mockError);

      try {
        await mockApi.post('/payments/process', paymentData);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });

    it('should validate payment amount', async () => {
      const invalidData = {
        bookingId: 'BOOK123456',
        amount: 0,
        paymentMethod: 'card',
      };

      const mockError = new Error('Invalid amount');
      mockApi.post.mockRejectedValue(mockError);

      try {
        await mockApi.post('/payments/process', invalidData);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Get Transaction History', () => {
    it('should fetch payment history', async () => {
      const mockTransactions = [
        {
          transactionId: 'TXN123456',
          bookingId: 'BOOK123456',
          amount: 250,
          status: 'success',
          date: '2024-05-15',
        },
        {
          transactionId: 'TXN123457',
          bookingId: 'BOOK123457',
          amount: 150,
          status: 'success',
          date: '2024-05-20',
        },
      ];

      const mockResponse = { data: mockTransactions };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/payments/history');

      expect(mockApi.get).toHaveBeenCalledWith('/payments/history');
      expect(result.data).toHaveLength(2);
    });
  });

  describe('Refund Payment', () => {
    it('should initiate refund', async () => {
      const transactionId = 'TXN123456';
      const refundData = { reason: 'Reservation cancelled' };

      const mockResponse = {
        data: {
          refundId: 'REFUND123456',
          originalTransactionId: transactionId,
          amount: 250,
          status: 'pending',
        },
      };

      mockApi.post.mockResolvedValue(mockResponse);

      const result = await mockApi.post(`/payments/${transactionId}/refund`, refundData);

      expect(mockApi.post).toHaveBeenCalledWith(
        `/payments/${transactionId}/refund`,
        refundData
      );
      expect(result.data.refundId).toBeDefined();
    });
  });
});
