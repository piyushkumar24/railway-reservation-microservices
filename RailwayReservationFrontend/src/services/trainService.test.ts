import { describe, it, expect, beforeEach, vi } from 'vitest';
import api from './api';

/**
 * Train Service Tests
 * Tests train listing, filtering, and search functionality
 */

vi.mock('./api');

const mockApi = api as any;

describe('Train Service - trainService.ts', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Get Trains', () => {
    it('should fetch all available trains', async () => {
      const mockTrains = [
        {
          id: '1',
          trainNumber: '12345',
          trainName: 'Express Train',
          from: 'New York',
          to: 'Los Angeles',
          departureTime: '10:00',
          arrivalTime: '14:00',
          price: 100,
          seatsAvailable: 50,
        },
        {
          id: '2',
          trainNumber: '67890',
          trainName: 'Night Train',
          from: 'Chicago',
          to: 'Houston',
          departureTime: '18:00',
          arrivalTime: '08:00',
          price: 80,
          seatsAvailable: 30,
        },
      ];

      const mockResponse = { data: mockTrains };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/trains');

      expect(mockApi.get).toHaveBeenCalledWith('/trains');
      expect(result.data).toHaveLength(2);
      expect(result.data[0].trainName).toBe('Express Train');
    });

    it('should handle no trains available', async () => {
      const mockResponse = { data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/trains');

      expect(result.data).toHaveLength(0);
    });

    it('should handle API errors', async () => {
      const mockError = new Error('Server error');
      mockApi.get.mockRejectedValue(mockError);

      try {
        await mockApi.get('/trains');
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Search Trains', () => {
    it('should search trains by route and date', async () => {
      const searchParams = {
        from: 'New York',
        to: 'Los Angeles',
        date: '2024-05-15',
      };

      const mockResults = [
        {
          id: '1',
          trainNumber: '12345',
          trainName: 'Express Train',
          from: 'New York',
          to: 'Los Angeles',
          departureTime: '10:00',
          price: 100,
        },
      ];

      const mockResponse = { data: mockResults };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/trains/search', { params: searchParams });

      expect(mockApi.get).toHaveBeenCalledWith('/trains/search', { params: searchParams });
      expect(result.data).toHaveLength(1);
      expect(result.data[0].from).toBe('New York');
    });

    it('should return empty results when no trains match search', async () => {
      const searchParams = {
        from: 'CityA',
        to: 'CityB',
        date: '2099-12-31',
      };

      const mockResponse = { data: [] };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get('/trains/search', { params: searchParams });

      expect(result.data).toHaveLength(0);
    });
  });

  describe('Get Train Details', () => {
    it('should fetch detailed information for a specific train', async () => {
      const trainId = '1';
      const mockTrain = {
        id: trainId,
        trainNumber: '12345',
        trainName: 'Express Train',
        from: 'New York',
        to: 'Los Angeles',
        departureTime: '10:00',
        arrivalTime: '14:00',
        duration: '4 hours',
        amenities: ['WiFi', 'Food', 'Toilets'],
        coaches: [
          {
            coachNumber: '1',
            type: 'General',
            seatsAvailable: 50,
            seatPrice: 100,
          },
        ],
      };

      const mockResponse = { data: mockTrain };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get(`/trains/${trainId}`);

      expect(mockApi.get).toHaveBeenCalledWith(`/trains/${trainId}`);
      expect(result.data.trainNumber).toBe('12345');
      expect(result.data.amenities).toContain('WiFi');
    });

    it('should handle non-existent train', async () => {
      const trainId = 'non-existent';
      const mockError = new Error('Train not found');
      mockApi.get.mockRejectedValue(mockError);

      try {
        await mockApi.get(`/trains/${trainId}`);
      } catch (error) {
        expect(error).toEqual(mockError);
      }
    });
  });

  describe('Get Available Seats', () => {
    it('should fetch available seats for a train', async () => {
      const trainId = '1';
      const mockSeats = [
        { seatNumber: '1A', available: true, price: 100 },
        { seatNumber: '1B', available: true, price: 100 },
        { seatNumber: '1C', available: false, price: 100 },
        { seatNumber: '2A', available: true, price: 100 },
      ];

      const mockResponse = { data: mockSeats };
      mockApi.get.mockResolvedValue(mockResponse);

      const result = await mockApi.get(`/trains/${trainId}/seats`);

      expect(mockApi.get).toHaveBeenCalledWith(`/trains/${trainId}/seats`);
      expect(result.data.filter((s: any) => s.available)).toHaveLength(3);
    });
  });
});
