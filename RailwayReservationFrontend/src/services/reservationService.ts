import axios, { AxiosError } from 'axios';
import type { Reservation, ReservationRequest, ApiWrapperResponse } from '../types';

const reservationApi = axios.create({
  baseURL: '/reservation-api/api/v1/orders',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

reservationApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('rr_token');
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

function extractError(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (data?.message) return data.message;
    if (typeof data === 'string' && data.length < 300) return data;
    if (error.response?.status === 401) return 'Please log in to continue.';
    if (error.response?.status === 403) return 'You are not authorized for this action.';
    if (error.response?.status === 404) return 'Reservation not found.';
    if (error.message) return error.message;
  }
  return 'An unexpected error occurred.';
}

export const reservationService = {
  /** GET /orders/stripe-config */
  getStripeConfig: async (): Promise<string> => {
    try {
      const res = await reservationApi.get<ApiWrapperResponse<string>>('/stripe-config');
      return res.data?.data ?? '';
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** POST /orders/addOrder */
  bookTicket: async (req: ReservationRequest): Promise<Reservation> => {
    try {
      const res = await reservationApi.post<ApiWrapperResponse<Reservation>>('/addOrder', req);
      return res.data.data;
    } catch (err) {
      throw new Error(extractError(err));
    } 
  },

  /** GET /orders/details/{pnr} */
  getReservationByPnr: async (pnr: number): Promise<Reservation[]> => {
    try {
      const res = await reservationApi.get<ApiWrapperResponse<Reservation[]>>(`/details/${pnr}`);
      return res.data?.data ?? [];
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** GET /orders/payment-lookup/pnr/{pnr} (Bypass wrapper if needed for payment lookup) */
  getReservationByPnrForPayment: async (pnr: number): Promise<Reservation> => {
    try {
      const res = await reservationApi.get<Reservation>(`/payment-lookup/pnr/${pnr}`);
      return res.data;
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** GET /orders/payment-lookup/charge/{chargeId} */
  getReservationByPaymentId: async (chargeId: string): Promise<Reservation> => {
    try {
      const res = await reservationApi.get<Reservation>(`/payment-lookup/charge/${chargeId}`);
      return res.data;
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** GET /orders/admin/all-reservations — all reservations (admin) */
  getAllReservations: async (): Promise<Reservation[]> => {
    try {
      const res = await reservationApi.get<ApiWrapperResponse<Reservation[]>>('/admin/all-reservations');
      return res.data?.data ?? [];
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** GET /orders/findAllPass — current logged-in user */
  getMyReservations: async (): Promise<Reservation[]> => {
    try {
      const res = await reservationApi.get<ApiWrapperResponse<Reservation[]>>('/findAllPass');
      return res.data?.data ?? [];
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** POST /orders/payment/{pnr} — Stripe token payment */
  makePayment: async (pnr: number, stripeToken: { id: string }): Promise<Reservation> => {
    try {
      const res = await reservationApi.post<ApiWrapperResponse<Reservation>>(
        `/payment/${pnr}`,
        { token: stripeToken }
      );
      return res.data.data;
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** DELETE /orders/delete/{pnr} */
  cancelReservation: async (pnr: number): Promise<string> => {
    try {
      const res = await reservationApi.delete<ApiWrapperResponse<string>>(`/delete/${pnr}`);
      return res.data?.message ?? 'Reservation cancelled.';
    } catch (err) {
      throw new Error(extractError(err));
    }
  },
};
