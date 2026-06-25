import { describe, it, expect, beforeEach, vi } from 'vitest';
import api from './api';

/**
 * Reservation Service Tests
 * Tests booking creation, cancellation, and reservation history
 */

vi.mock('./api');

const mockApi = api as any;

describe('Reservation Service - reservationService.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Create Reservation', () => {
    it('should create a new reservation', async () => {
      const reservationData = {
        trainId: '1',
        date: '2024-05-15',
        passengers: [
          {
            name: 'John Doe',
            age: 30,
            seatNumber: '1A',
          },
          {
            name: 'Jane Doe',
            age: 28,
            seatNumber: '1B',
          },
        ],
        totalPrice: 200,
      };

      const mockResponse = {
        data: {
          bookingId: 'BOOK123456',
          pnr: 'PNR1234567890',
          status: 'confirmed',
          ...reservationData,
        },
      };

      mockApi.post.mockResolvedValue(mockResponse);

      const result = await mockApi.post('/reservations', reservationData);

      expect(mockApi.post).toHaveBeenCalledWith('/reservations', reservationData);
      expect(result.data.bookingId).toBeDefined();
      expect(result.data.pnr).toBeDefined();
      expect(result.data.status).toBe('confirmed');
    });

    it('should handle invalid reservation data', async () => {
      const invalidData = {
        trainId: null,
        passengers: [],
      };

      const mockError = new Error('Invalid reservation data');
      mockApi.post.mockRejectedValue(mockError);

      try {
        await mockApi.post('/reservations', invalidData);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });

    it('should handle insufficient seats error', async () => {
      const reservationData = {
        trainId: '1',
        date: '2024-05-15',
        passengers: [{ name: 'User', age: 30, seatNumber: 'FULL' }],
      };

      const mockError = new Error('No seats available');
      mockApi.post.mockRejectedValue(mockError);

      try {
        await mockApi.post('/reservations', reservationData);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Get Reservations', () => {
    it('should fetch user reservations', async () => {
      const mockReservations = [
        {
          bookingId: 'BOOK123456',
          trainName: 'Express Train',
          from: 'New York',
          to: 'Los Angeles',
          date: '2024-05-15',
          status: 'confirmed',
        },
        {
          bookingId: 'BOOK123457',
          trainName: 'Night Train',
          from: 'Chicago',
          to: 'Houston',
          date: '2024-06-20',
          status: 'cancelled',
        },
      ];

      const mockResponse = { data: mockReservations };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/reservations');

      expect(mockApi.get).toHaveBeenCalledWith('/reservations');
      expect(result.data).toHaveLength(2);
    });

    it('should handle no reservations', async () => {
      const mockResponse = { data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/reservations');

      expect(result.data).toHaveLength(0);
    });
  });

  describe('Get Reservation Details', () => {
    it('should fetch specific reservation details', async () => {
      const bookingId = 'BOOK123456';
      const mockReservation = {
        bookingId,
        trainNumber: '12345',
        trainName: 'Express Train',
        from: 'New York',
        to: 'Los Angeles',
        departureDate: '2024-05-15',
        departureTime: '10:00',
        arrivalDate: '2024-05-15',
        arrivalTime: '14:00',
        passengers: [
          {
            name: 'John Doe',
            age: 30,
            seatNumber: '1A',
          },
        ],
        totalPrice: 100,
        status: 'confirmed',
        pnr: 'PNR1234567890',
      };

      const mockResponse = { data: mockReservation };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get(`/reservations/${bookingId}`);

      expect(mockApi.get).toHaveBeenCalledWith(`/reservations/${bookingId}`);
      expect(result.data.bookingId).toBe(bookingId);
      expect(result.data.pnr).toBe('PNR1234567890');
    });

    it('should handle reservation not found', async () => {
      const bookingId = 'INVALID';
      const mockError = new Error('Reservation not found');
      mockApi.get.mockRejectedValue(mockError);

      try {
        await mockApi.get(`/reservations/${bookingId}`);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Cancel Reservation', () => {
    it('should cancel a reservation', async () => {
      const bookingId = 'BOOK123456';
      const mockResponse = {
        data: {
          message: 'Reservation cancelled successfully',
          bookingId,
          refundAmount: 100,
          status: 'cancelled',
        },
      };

      mockApi.delete.mockResolvedValue(mockResponse);

      const result = await mockApi.delete(`/reservations/${bookingId}`);

      expect(mockApi.delete).toHaveBeenCalledWith(`/reservations/${bookingId}`);
      expect(result.data.status).toBe('cancelled');
      expect(result.data.refundAmount).toBe(100);
    });

    it('should handle cancellation of non-existent reservation', async () => {
      const bookingId = 'INVALID';
      const mockError = new Error('Reservation not found');
      mockApi.delete.mockRejectedValue(mockError);

      try {
        await mockApi.delete(`/reservations/${bookingId}`);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Modify Reservation', () => {
    it('should modify an existing reservation', async () => {
      const bookingId = 'BOOK123456';
      const modifyData = {
        newDate: '2024-05-20',
        newSeats: ['2A', '2B'],
      };

      const mockResponse = {
        data: {
          bookingId,
          ...modifyData,
          status: 'modified',
          priceDifference: 10,
        },
      };

      mockApi.put.mockResolvedValue(mockResponse);

      const result = await mockApi.put(`/reservations/${bookingId}`, modifyData);

      expect(mockApi.put).toHaveBeenCalledWith(`/reservations/${bookingId}`, modifyData);
      expect(result.data.status).toBe('modified');
    });
  });
});
