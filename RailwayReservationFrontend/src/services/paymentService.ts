import axios, { AxiosError } from 'axios';
import type { Payment, Reservation } from '../types';

const paymentApi = axios.create({
  baseURL: '/reservation-api/api/v1/orders/payment-lookup',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
});

paymentApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('rr_token');
  if (token) config.headers['Authorization'] = `Bearer ${token}`;
  return config;
});

function extractError(error: unknown): string {
  if (error instanceof AxiosError) {
    const data = error.response?.data;
    if (typeof data === 'string' && data.length < 300) return data;
    if (data?.message) return data.message;
    if (error.response?.status === 401) return 'Please log in to continue.';
    if (error.response?.status === 404) return 'Payment not found.';
    if (error.message) return error.message;
  }
  return 'Payment service error.';
}

// Adapter to map Reservation to the Payment interface used by the UI
function adaptReservationToPayment(res: Reservation): Payment {
  return {
    id: res.id,
    chargeId: res.paymentId || 'Pending processing',
    amount: (res.totalAmount || 0) * 100, // UI expects cents
    currency: 'INR',
    stripeEmail: res.userEmail,
    description: `Ticket for ${res.trainName} (${res.origin} to ${res.destination})`,
    status: res.status === 'PAID' ? 'SUCCESS' : res.status === 'PENDING' ? 'PENDING' : 'FAILED',
    pnr: res.pnr,
    userEmail: res.userEmail,
    createdAt: res.createdAt,
    updatedAt: res.updatedAt,
  };
}

export const paymentService = {
  /** GET /payment-lookup/charge/{chargeId} — by Stripe charge/payment ID */
  getPaymentByStripeId: async (chargeId: string): Promise<Payment> => {
    try {
      const res = await paymentApi.get<Reservation>(`/charge/${chargeId}`);
      return adaptReservationToPayment(res.data);
    } catch (err) {
      throw new Error(extractError(err));
    }
  },

  /** GET /payment-lookup/pnr/{pnr} — by reservation PNR */
  getPaymentByPnr: async (pnr: number): Promise<Payment> => {
    try {
      const res = await paymentApi.get<Reservation>(`/pnr/${pnr}`);
      return adaptReservationToPayment(res.data);
    } catch (err) {
      throw new Error(extractError(err));
    }
  },
};
