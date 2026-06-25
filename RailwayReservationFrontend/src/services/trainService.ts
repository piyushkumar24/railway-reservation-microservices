import axios, { AxiosError } from 'axios';
import type { Train, TrainDto } from '../types';

// Separate Axios instance for TrainDetails microservice on port 8090
const trainApi = axios.create({
  baseURL: '/train-api/api/v1/search',
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// No JWT needed - TrainDetails does not have security configured
// (no Spring Security on TrainDetails service per backend code review)

function extractErrorMessage(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (typeof data === 'string' && data.length < 200) return data;
    if (error.response?.status === 404) return 'Train not found.';
    if (error.response?.status === 409) return 'A train with this ID already exists.';
    if (error.response?.status === 500) return 'Server error. Please check if TrainDetails service is running on port 8090.';
    if (error.message) return error.message;
  }
  return 'An unexpected error occurred. Please try again.';
}

export const trainService = {
  /** POST /search/addTrain */
  addTrain: async (train: Omit<Train, 'fare'> & { fare: number }): Promise<string> => {
    try {
      const res = await trainApi.post<string>('/addTrain', train);
      return typeof res.data === 'string' ? res.data : 'Train added successfully.';
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** GET /search/{id} — returns full entity */
  getTrainById: async (id: string): Promise<Train> => {
    try {
      const res = await trainApi.get<Train>(`/${id}`);
      if (!res.data) throw new Error('Train not found.');
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** GET /search/train/{id} — returns DTO */
  getTrainByIdAsDto: async (id: string): Promise<TrainDto> => {
    try {
      const res = await trainApi.get<TrainDto>(`/train/${id}`);
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** DELETE /search/delete/{id} */
  deleteTrain: async (id: string): Promise<string> => {
    try {
      const res = await trainApi.delete<string>(`/delete/${id}`);
      return typeof res.data === 'string' ? res.data : 'Train deleted successfully.';
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** PUT /search/update/{id} */
  updateTrain: async (id: string, train: Train): Promise<Train> => {
    try {
      const res = await trainApi.put<Train>(`/update/${id}`, { ...train, id });
      return res.data;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** GET /search/findAllTrains */
  getAllTrains: async (): Promise<Train[]> => {
    try {
      const res = await trainApi.get<Train[]>('/findAllTrains');
      return res.data ?? [];
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** GET /search/findAllTrains/{id} */
  getTrainFromAll: async (id: string): Promise<Train | null> => {
    try {
      const res = await trainApi.get<Train | null>(`/findAllTrains/${id}`);
      return res.data ?? null;
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },

  /** GET /search/getby/{origin}/{destination} */
  getTrainsByRoute: async (origin: string, destination: string): Promise<Train[]> => {
    try {
      const res = await trainApi.get<Train[]>(`/getby/${encodeURIComponent(origin)}/${encodeURIComponent(destination)}`);
      return res.data ?? [];
    } catch (err) {
      throw new Error(extractErrorMessage(err));
    }
  },
};
