export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  role?: string;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  type?: string;
  message?: string;
  user?: User;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  phoneNumber: string;
}

export interface UpdateUserRequest {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  phoneNumber: string;
}

export interface ApiError {
  message: string;
  status?: number;
  errors?: Record<string, string>;
}

// TrainDetails types (port 8090, /api/v1/search)
export interface Train {
  id: string;
  trainName: string;
  depTime: string;
  origin: string;
  destination: string;
  fare: number;
}

export interface TrainDto {
  id: string;
  trainName: string;
  depTime: string;
  origin: string;
  destination: string;
  fare: number;
}

export interface TrainFormData {
  id: string;
  trainName: string;
  depTime: string;
  origin: string;
  destination: string;
  fare: string; // string for form input, convert to number before sending
}

// ── TrainReservation types (port 8091, /api/v1/orders) ──
export type ReservationStatus = 'PENDING' | 'PAID' | 'FAILED' | 'CANCELLED';

export interface Reservation {
  id: number;
  name: string;
  sex: string;
  age: number;
  address: string;
  trainId: string;
  trainName: string;
  className: string;
  quantity: number;
  origin: string;
  destination: string;
  journeyDate: string;
  pnr: number;
  fare: number;
  totalAmount: number;
  userEmail: string;
  status: ReservationStatus;
  paymentId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ReservationRequest {
  name: string;
  sex: string;
  age: number;
  address: string;
  trainId: string;
  className: string;
  quantity: number;
  origin: string;
  destination: string;
  journeyDate: string;
}

export interface ApiWrapperResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

// ── PaymentGateway types (port 8083, /api/v1/payment) ──
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED' | 'REFUNDED';

export interface Payment {
  id: number;
  chargeId: string;
  amount: number;
  currency: string;
  stripeEmail: string;
  description?: string;
  status: PaymentStatus;
  pnr?: number;
  userEmail?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface GatewayPaymentRequest {
  description: string;
  amount: number;
  currency: 'INR' | 'USD';
  stripeEmail?: string;
  token: { id: string; email: string };
}

// ── Admin ──
export interface AdminUserUpdate {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  phoneNumber: string;
}

