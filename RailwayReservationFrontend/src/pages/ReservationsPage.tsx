import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import { loadStripe } from '@stripe/stripe-js';
import {
  Elements,
  CardElement,
  useStripe,
  useElements,
} from '@stripe/react-stripe-js';
import {
  RiTicketLine, RiSearchLine, RiAddLine, RiDeleteBinLine, RiCloseLine,
  RiCheckLine, RiAlertLine, RiMapPinLine, RiUserLine,
  RiCalendarLine, RiArrowRightLine, RiShieldCheckLine,
  RiRefreshLine, RiBankCardLine, RiInformationLine, RiTrainLine,
  RiLockLine, RiErrorWarningLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { reservationService } from '../services/reservationService';
import type { Reservation, ReservationRequest, Train } from '../types';

// ─── Stripe publishable key (same as backend application.properties) ───────
const STRIPE_PK =
  'pk_test_51T9ipW3Z3X1fnaE3M3BLAEqVcJnGfJeL9bhjHgikyNVTxH5D6syAHUANSGxl6SIJXPUNT74gnnSOlrlFINUXviE60091dDdIWX';

// Lazily initialise stripe once module loads
const stripePromise = loadStripe(STRIPE_PK);

// ─── Stripe CardElement appearance that matches the dark UI ─────────────────
const CARD_ELEMENT_OPTIONS = {
  style: {
    base: {
      color: '#ffffff',
      fontFamily: '"Inter", sans-serif',
      fontSize: '15px',
      fontSmoothing: 'antialiased',
      '::placeholder': { color: '#6b7280' },
      iconColor: '#6b7280',
    },
    invalid: {
      color: '#f87171',
      iconColor: '#f87171',
    },
  },
  hidePostalCode: true,
};

// ─── helpers ────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<string, string> = {
  PENDING:   'badge-yellow',
  PAID:      'badge-green',
  FAILED:    'badge-red',
  CANCELLED: 'badge-gray',
};

function StatusBadge({ status }: { status: string }) {
  return <span className={STATUS_COLORS[status] ?? 'badge-gray'}>{status}</span>;
}

type Tab = 'my-tickets' | 'book' | 'pnr-lookup';
const CLASSES = ['First Class', 'Second Class', 'Sleeper', 'AC 3 Tier', 'AC 2 Tier', 'AC First Class'];

// ─── ReservationCard ─────────────────────────────────────────────────────────
function ReservationCard({
  r, onCancel, onPay,
}: {
  r: Reservation;
  onCancel: (r: Reservation) => void;
  onPay: (r: Reservation) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-card p-5 space-y-3 border border-rail-border/30 hover:border-emerald-500/30 transition-all duration-300"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-poppins font-bold text-white">{r.trainName || r.trainId}</span>
            <StatusBadge status={r.status} />
          </div>
          <p className="text-xs text-gray-500 font-mono">PNR: {r.pnr}</p>
        </div>
        <div className="text-right">
          <p className="text-emerald-400 font-bold text-lg">₹ {r.totalAmount?.toLocaleString('en-IN')}</p>
          <p className="text-xs text-gray-600">{r.quantity} × ₹{r.fare?.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="flex items-center gap-3 bg-rail-darker/60 rounded-xl px-4 py-2.5">
        <div className="text-center flex-1">
          <p className="text-[10px] text-gray-600">From</p>
          <p className="text-xs font-bold text-white uppercase tracking-wider">{r.origin}</p>
        </div>
        <RiArrowRightLine className="text-primary-500 flex-shrink-0" />
        <div className="text-center flex-1">
          <p className="text-[10px] text-gray-600">To</p>
          <p className="text-xs font-bold text-white uppercase tracking-wider">{r.destination}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 text-xs text-gray-500">
        <span className="flex items-center gap-1"><RiUserLine className="text-primary-400 flex-shrink-0" />{r.name}</span>
        <span className="flex items-center gap-1"><RiCalendarLine className="text-amber-400 flex-shrink-0" />
          {r.journeyDate ? new Date(r.journeyDate).toLocaleDateString('en-IN') : '—'}
        </span>
        <span className="flex items-center gap-1"><RiTicketLine className="text-emerald-400 flex-shrink-0" />{r.className}</span>
      </div>

      {r.status === 'PENDING' && (
        <div className="flex gap-2 pt-1">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onPay(r)}
            className="btn-primary py-2 text-xs flex-1"
          >
            <RiBankCardLine /> Pay Now
          </motion.button>
          <button onClick={() => onCancel(r)} className="btn-danger py-2 text-xs">
            <RiDeleteBinLine /> Cancel
          </button>
        </div>
      )}

      {r.status === 'PAID' && r.paymentId && (
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2">
          <RiCheckLine className="flex-shrink-0" />
          <span>Paid · Charge: <span className="font-mono">{r.paymentId}</span></span>
        </div>
      )}
    </motion.div>
  );
}

// ─── Booking Form ─────────────────────────────────────────────────────────────
interface BookFormState {
  name: string; sex: string; age: string; address: string;
  trainId: string; className: string; quantity: string;
  origin: string; destination: string; journeyDate: string;
}

const emptyBook = (): BookFormState => ({
  name: '', sex: 'Male', age: '', address: '',
  trainId: '', className: 'Sleeper', quantity: '1',
  origin: '', destination: '', journeyDate: '',
});

interface BookingFormProps {
  onSuccess: (r: Reservation) => void;
  prefillTrain?: Train | null;
}

function BookingForm({ onSuccess, prefillTrain }: BookingFormProps) {
  const [form, setForm] = useState<BookFormState>(() =>
    prefillTrain
      ? { ...emptyBook(), trainId: prefillTrain.id, origin: prefillTrain.origin, destination: prefillTrain.destination }
      : emptyBook()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (prefillTrain) {
      setForm(f => ({ ...f, trainId: prefillTrain.id, origin: prefillTrain.origin, destination: prefillTrain.destination }));
    }
  }, [prefillTrain]);

  const set = (k: keyof BookFormState, v: string) => { setForm(f => ({ ...f, [k]: v })); setError(''); };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const req: ReservationRequest = {
      name: form.name.trim(),
      sex: form.sex,
      age: parseInt(form.age),
      address: form.address.trim(),
      trainId: form.trainId.trim(),
      className: form.className,
      quantity: parseInt(form.quantity),
      origin: form.origin.trim(),
      destination: form.destination.trim(),
      journeyDate: new Date(form.journeyDate).toISOString(),
    };
    if (!req.trainId)  { setError('Train ID is required.'); return; }
    if (!req.name)     { setError('Passenger name is required.'); return; }
    if (isNaN(req.age) || req.age < 1) { setError('Please enter a valid age.'); return; }
    if (!req.origin || !req.destination) { setError('Origin and destination are required.'); return; }
    if (!form.journeyDate) { setError('Journey date is required.'); return; }

    setIsLoading(true);
    try {
      const res = await reservationService.bookTicket(req);
      onSuccess(res);
      setForm(emptyBook());
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Booking failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {prefillTrain && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-primary-500/10 border border-primary-500/30 rounded-xl p-4 flex items-center gap-3"
        >
          <div className="w-9 h-9 bg-primary-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
            <RiTrainLine className="text-primary-400 text-lg" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">{prefillTrain.trainName}</p>
            <p className="text-xs text-gray-400 truncate">
              {prefillTrain.origin} → {prefillTrain.destination}&nbsp;•&nbsp;
              <span className="text-emerald-400 font-semibold">₹{prefillTrain.fare.toLocaleString('en-IN')}</span>
              &nbsp;•&nbsp;<span className="text-amber-400">{prefillTrain.depTime}</span>
            </p>
          </div>
        </motion.div>
      )}

      {/* Passenger */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <RiUserLine className="text-primary-400" /> Passenger Details
        </h3>
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="input-label">Full Name</label>
            <input value={form.name} onChange={e => set('name', e.target.value)} placeholder="Passenger full name" className="input-field" required />
          </div>
          <div>
            <label className="input-label">Age</label>
            <input type="number" value={form.age} onChange={e => set('age', e.target.value)} placeholder="Age" className="input-field" min="1" max="120" required />
          </div>
          <div>
            <label className="input-label">Gender</label>
            <select value={form.sex} onChange={e => set('sex', e.target.value)} className="input-field">
              <option>Male</option><option>Female</option><option>Other</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className="input-label">Address</label>
            <input value={form.address} onChange={e => set('address', e.target.value)} placeholder="Residential address" className="input-field" />
          </div>
        </div>
      </div>

      {/* Journey */}
      <div className="glass-card p-5">
        <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <RiMapPinLine className="text-emerald-400" /> Journey Details
        </h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="input-label">Train ID</label>
            <input
              value={form.trainId}
              onChange={e => set('trainId', e.target.value)}
              placeholder="e.g. 12301"
              className={`input-field ${prefillTrain ? 'opacity-60 cursor-not-allowed' : ''}`}
              readOnly={!!prefillTrain}
              required
            />
          </div>
          <div>
            <label className="input-label">Travel Class</label>
            <select value={form.className} onChange={e => set('className', e.target.value)} className="input-field">
              {CLASSES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="input-label">From</label>
            <input
              value={form.origin}
              onChange={e => set('origin', e.target.value)}
              placeholder="Origin station"
              className={`input-field ${prefillTrain ? 'opacity-60 cursor-not-allowed' : ''}`}
              readOnly={!!prefillTrain}
              required
            />
          </div>
          <div>
            <label className="input-label">To</label>
            <input
              value={form.destination}
              onChange={e => set('destination', e.target.value)}
              placeholder="Destination station"
              className={`input-field ${prefillTrain ? 'opacity-60 cursor-not-allowed' : ''}`}
              readOnly={!!prefillTrain}
              required
            />
          </div>
          <div>
            <label className="input-label">Journey Date</label>
            <input
              type="date"
              value={form.journeyDate}
              onChange={e => set('journeyDate', e.target.value)}
              className="input-field"
              min={new Date().toISOString().split('T')[0]}
              required
            />
          </div>
          <div>
            <label className="input-label">No. of Seats</label>
            <input type="number" value={form.quantity} onChange={e => set('quantity', e.target.value)} className="input-field" min="1" max="10" />
          </div>
        </div>
      </div>

      {/* Fare preview */}
      {prefillTrain && (
        <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-5 py-4">
          <div>
            <p className="text-xs text-gray-500">Estimated Total</p>
            <p className="text-2xl font-bold text-emerald-400 mt-0.5">
              ₹{(prefillTrain.fare * (parseInt(form.quantity) || 1)).toLocaleString('en-IN')}
            </p>
          </div>
          <div className="text-right text-xs text-gray-500">
            <p>{parseInt(form.quantity) || 1} seat(s)</p>
            <p>₹{prefillTrain.fare.toLocaleString('en-IN')} / seat</p>
          </div>
        </div>
      )}

      {error && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-2"
        >
          <RiAlertLine className="flex-shrink-0" /> {error}
        </motion.div>
      )}

      <motion.button
        type="submit"
        disabled={isLoading}
        whileHover={{ scale: isLoading ? 1 : 1.01 }}
        whileTap={{ scale: 0.98 }}
        className="btn-primary w-full py-3 text-base"
      >
        {isLoading
          ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Booking...</>
          : <><RiAddLine /> Book Ticket</>
        }
      </motion.button>
    </form>
  );
}

// ─── Stripe Payment Form (inner) ──────────────────────────────────────────────
// Must be rendered inside <Elements> provider
interface StripePayFormProps {
  reservation: Reservation;
  onClose: () => void;
  onSuccess: (r: Reservation) => void;
}

function StripePayForm({ reservation, onClose, onSuccess }: StripePayFormProps) {
  const stripe    = useStripe();
  const elements  = useElements();


  const [cardName,   setCardName]   = useState('');
  const [cardReady,  setCardReady]  = useState(false);
  const [cardError,  setCardError]  = useState('');
  const [isLoading,  setIsLoading]  = useState(false);
  const [error,      setError]      = useState('');
  const [step,       setStep]       = useState<'form' | 'processing' | 'done'>('form');

  const handlePay = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements) { setError('Stripe is not loaded. Please refresh the page.'); return; }
    if (!cardName.trim())     { setError('Please enter the cardholder name.'); return; }
    if (!cardReady)           { setError('Please fill in your card details.'); return; }
    if (cardError)            { setError(cardError); return; }

    const cardEl = elements.getElement(CardElement);
    if (!cardEl) { setError('Card input not found. Please refresh.'); return; }

    setIsLoading(true);
    setError('');
    setStep('processing');

    try {
      // Create a Stripe token from the card element (real Stripe tokenization)
      const { token, error: stripeErr } = await stripe.createToken(cardEl, {
        name: cardName.trim(),
      });

      if (stripeErr) {
        setError(stripeErr.message ?? 'Card validation failed.');
        setStep('form');
        setIsLoading(false);
        return;
      }

      if (!token?.id) {
        setError('Failed to generate payment token. Please check your card details.');
        setStep('form');
        setIsLoading(false);
        return;
      }

      // Send token to backend: POST /orders/payment/{pnr}
      // Backend: { token: { id: "tok_xxx" } } → Charge.create({ source: token, ... })
      const updated = await reservationService.makePayment(reservation.pnr, { id: token.id });

      setStep('done');
      setTimeout(() => { onSuccess(updated); onClose(); }, 2000);

    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment failed. Please try again.');
      setStep('form');
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence mode="wait">
      {step === 'done' ? (
        <motion.div
          key="done"
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-10"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
            className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-5 border-2 border-emerald-500/50"
          >
            <RiCheckLine className="text-emerald-400 text-4xl" />
          </motion.div>
          <h2 className="text-2xl font-bold text-white font-poppins mb-2">Payment Successful!</h2>
          <p className="text-gray-400 text-sm mb-1">Your ticket is confirmed.</p>
          <p className="text-emerald-400 font-mono font-bold text-lg">PNR: {reservation.pnr}</p>
          <p className="text-xs text-gray-600 mt-1">Closing automatically…</p>
        </motion.div>
      ) : step === 'processing' ? (
        <motion.div
          key="processing"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="text-center py-12"
        >
          <div className="relative w-16 h-16 mx-auto mb-5">
            <div className="absolute inset-0 border-2 border-primary-500/20 rounded-full" />
            <div className="absolute inset-0 border-2 border-transparent border-t-primary-500 rounded-full animate-spin" />
          </div>
          <p className="text-white font-semibold text-lg">Processing Payment…</p>
          <p className="text-gray-500 text-sm mt-1">Please wait, do not close this window.</p>
        </motion.div>
      ) : (
        <motion.div key="form" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-xl font-bold text-white font-poppins">Complete Payment</h2>
              <p className="text-xs text-gray-500 mt-0.5">PNR #{reservation.pnr} · {reservation.trainName}</p>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="w-8 h-8 flex items-center justify-center text-gray-500 hover:text-white rounded-lg hover:bg-white/10 transition-all disabled:opacity-40"
            >
              <RiCloseLine className="text-xl" />
            </button>
          </div>

          {/* Amount card */}
          <div className="bg-gradient-to-r from-primary-600/20 via-primary-500/10 to-emerald-500/10 border border-primary-500/30 rounded-2xl p-5 mb-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-400 mb-1">Amount Due</p>
                <p className="text-4xl font-bold text-white font-poppins">
                  ₹{reservation.totalAmount?.toLocaleString('en-IN')}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  {reservation.quantity} seat(s) · {reservation.className} · {reservation.origin} → {reservation.destination}
                </p>
              </div>
              <div className="text-right">
                <div className="w-12 h-12 bg-primary-500/20 rounded-xl flex items-center justify-center">
                  <RiShieldCheckLine className="text-primary-400 text-2xl" />
                </div>
                <p className="text-[10px] text-emerald-400 mt-1.5">Secured</p>
              </div>
            </div>
          </div>

          {/* Payment form */}
          <form onSubmit={handlePay} className="space-y-4">
            {/* Cardholder name */}
            <div>
              <label className="input-label">Cardholder Name</label>
              <input
                value={cardName}
                onChange={e => { setCardName(e.target.value); setError(''); }}
                placeholder="Name exactly as on card"
                className="input-field"
                disabled={isLoading}
                required
              />
            </div>

            {/* Stripe CardElement */}
            <div>
              <label className="input-label flex items-center gap-1.5">
                <RiBankCardLine /> Card Details
              </label>
              <div
                className="input-field py-3.5 cursor-text"
                style={{ background: 'rgba(10,12,20,0.8)' }}
              >
                <CardElement
                  options={CARD_ELEMENT_OPTIONS}
                  onChange={e => {
                    setCardReady(e.complete);
                    setCardError(e.error?.message ?? '');
                    if (e.error) setError(e.error.message ?? '');
                    else setError('');
                  }}
                />
              </div>
              <p className="text-[11px] text-gray-600 mt-1.5">
                Use test card: <span className="font-mono text-gray-500">4242 4242 4242 4242</span> · Any future expiry · Any CVC
              </p>
            </div>

            {/* Error */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-2"
              >
                <RiErrorWarningLine className="flex-shrink-0 text-base" /> {error}
              </motion.div>
            )}

            {/* Security note */}
            <div className="flex items-start gap-2 text-xs text-gray-600 bg-white/3 rounded-xl p-3 border border-white/5">
              <RiLockLine className="text-primary-400 flex-shrink-0 mt-0.5" />
              <span>
                Your card is processed securely by{' '}
                <span className="text-primary-400 font-medium">Stripe</span>.
                Card details are never stored on our servers.
              </span>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-1">
              <motion.button
                type="submit"
                disabled={isLoading || !stripe}
                whileHover={{ scale: isLoading || !stripe ? 1 : 1.02 }}
                whileTap={{ scale: 0.97 }}
                className="btn-primary flex-1 py-3.5 text-base"
              >
                <RiBankCardLine />
                Pay ₹{reservation.totalAmount?.toLocaleString('en-IN')}
              </motion.button>
              <button type="button" onClick={onClose} disabled={isLoading} className="btn-secondary px-5">
                Cancel
              </button>
            </div>
          </form>

          {/* Powered by Stripe badge */}
          <div className="flex items-center justify-center gap-1.5 mt-4">
            <RiShieldCheckLine className="text-gray-600 text-xs" />
            <p className="text-xs text-gray-600">Powered by <span className="text-gray-500 font-medium">Stripe</span></p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Payment Modal wrapper (provides Stripe context) ──────────────────────────
function PaymentModal({
  reservation, onClose, onSuccess,
}: { reservation: Reservation; onClose: () => void; onSuccess: (r: Reservation) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.92, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 24 }}
        transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        className="glass-card p-6 sm:p-8 w-full max-w-md shadow-2xl"
        onClick={e => e.stopPropagation()}
      >
        <Elements stripe={stripePromise}>
          <StripePayForm reservation={reservation} onClose={onClose} onSuccess={onSuccess} />
        </Elements>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export default function ReservationsPage() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as { train?: Train; tab?: Tab } | null;
  const prefillTrain  = locationState?.train ?? null;

  const [activeTab,       setActiveTab]       = useState<Tab>(locationState?.tab ?? 'my-tickets');
  const [myReservations,  setMyReservations]  = useState<Reservation[]>([]);
  const [isLoading,       setIsLoading]       = useState(false);
  const [listError,       setListError]       = useState('');
  const [toastMsg,        setToastMsg]        = useState('');
  const [toastType,       setToastType]       = useState<'success' | 'error'>('success');

  const [pnrInput,     setPnrInput]     = useState('');
  const [pnrResult,    setPnrResult]    = useState<Reservation | null>(null);
  const [pnrError,     setPnrError]     = useState('');
  const [isFindingPnr, setIsFindingPnr] = useState(false);

  const [payingFor,     setPayingFor]     = useState<Reservation | null>(null);
  const [cancelConfirm, setCancelConfirm] = useState<Reservation | null>(null);
  const [isCancelling,  setIsCancelling]  = useState(false);
  const [lastBooked,    setLastBooked]    = useState<Reservation | null>(null);

  // Navigate to book tab when arriving from train card
  useEffect(() => {
    if (locationState?.train) {
      setActiveTab('book');
      navigate(location.pathname, { replace: true, state: { train: locationState.train } });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToastMsg(msg); setToastType(type);
    setTimeout(() => setToastMsg(''), 4500);
  };

  const loadMyReservations = useCallback(async () => {
    if (!isAuthenticated) return;
    setIsLoading(true); setListError('');
    try {
      const res = await reservationService.getMyReservations();
      setMyReservations(res);
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : 'Failed to load reservations.');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => { loadMyReservations(); }, [loadMyReservations]);

  const handleBookSuccess = (r: Reservation) => {
    setLastBooked(r);
    showToast(`Ticket booked! PNR: ${r.pnr} — Complete payment to confirm.`);
    setActiveTab('my-tickets');
    loadMyReservations();
    navigate(location.pathname, { replace: true, state: null });
  };

  const handlePaySuccess = (updated: Reservation) => {
    setMyReservations(prev => prev.map(r => r.pnr === updated.pnr ? updated : r));
    if (lastBooked?.pnr === updated.pnr) setLastBooked(updated);
    showToast(`Payment confirmed! PNR ${updated.pnr} is now PAID.`);
  };

  const handleCancelConfirm = async () => {
    if (!cancelConfirm) return;
    setIsCancelling(true);
    try {
      await reservationService.cancelReservation(cancelConfirm.pnr);
      setCancelConfirm(null);
      showToast('Reservation cancelled successfully.');
      loadMyReservations();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Cancellation failed.', 'error');
    } finally {
      setIsCancelling(false);
    }
  };

  const handleLookupPnr = async (e: React.FormEvent) => {
    e.preventDefault();
    const pnr = parseInt(pnrInput.trim());
    if (isNaN(pnr)) { setPnrError('Please enter a valid PNR number.'); return; }
    setIsFindingPnr(true); setPnrError(''); setPnrResult(null);
    try {
      const results = await reservationService.getReservationByPnr(pnr);
      setPnrResult(results?.[0] ?? null);
      if (!results?.length) setPnrError('No reservation found with this PNR.');
    } catch (err: unknown) {
      setPnrError(err instanceof Error ? err.message : 'Lookup failed.');
    } finally {
      setIsFindingPnr(false);
    }
  };

  const tabs: { id: Tab; label: string; icon: React.ElementType; requireAuth?: boolean }[] = [
    { id: 'my-tickets', label: 'My Tickets',   icon: RiTicketLine, requireAuth: true },
    { id: 'book',       label: 'Book Ticket',   icon: RiAddLine,    requireAuth: true },
    { id: 'pnr-lookup', label: 'PNR Lookup',    icon: RiSearchLine },
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative">
      <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -24 }}
            className={`fixed top-20 right-4 z-50 text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-xl border max-w-sm ${
              toastType === 'success'
                ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                : 'bg-red-500/15 border-red-500/30 text-red-300'
            }`}
          >
            {toastType === 'success'
              ? <RiCheckLine className="text-emerald-400 flex-shrink-0" />
              : <RiAlertLine className="text-red-400 flex-shrink-0" />}
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-2xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
              <RiTicketLine className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-poppins text-white">Train Reservations</h1>
              <p className="text-sm text-gray-500">Book tickets, track reservations, and make payments via Stripe</p>
            </div>
          </div>
        </motion.div>

        {/* Post-booking success banner */}
        <AnimatePresence>
          {lastBooked && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className={`mb-6 border rounded-2xl p-4 flex items-center justify-between gap-3 ${
                lastBooked.status === 'PAID'
                  ? 'bg-emerald-500/10 border-emerald-500/30'
                  : 'bg-amber-500/10 border-amber-500/30'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {lastBooked.status === 'PAID'
                  ? <RiCheckLine className="text-emerald-400 text-xl flex-shrink-0" />
                  : <RiTicketLine className="text-amber-400 text-xl flex-shrink-0" />}
                <div className="min-w-0">
                  <p className={`font-semibold text-sm ${lastBooked.status === 'PAID' ? 'text-emerald-300' : 'text-amber-300'}`}>
                    {lastBooked.status === 'PAID' ? 'Ticket Confirmed!' : 'Ticket Booked — Payment Pending'}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {lastBooked.trainName} · PNR: <span className="font-mono font-bold text-white">{lastBooked.pnr}</span>
                    {' '}·{' '}₹{lastBooked.totalAmount?.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                {lastBooked.status === 'PENDING' && (
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    onClick={() => setPayingFor(lastBooked)}
                    className="btn-primary py-1.5 px-3 text-xs"
                  >
                    <RiBankCardLine /> Pay Now
                  </motion.button>
                )}
                <button onClick={() => setLastBooked(null)} className="text-gray-600 hover:text-gray-400 transition-colors">
                  <RiCloseLine />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>


        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 glass-card rounded-2xl mb-8 overflow-x-auto">
          {tabs.map(tab => {
            const disabled = !!(tab.requireAuth && !isAuthenticated);
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => !disabled && setActiveTab(tab.id)}
                disabled={disabled}
                title={disabled ? 'Please log in first' : undefined}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 flex-shrink-0 ${
                  activeTab === tab.id
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : disabled
                    ? 'text-gray-700 cursor-not-allowed'
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                <tab.icon className="text-base" />
                {tab.label}
                {disabled && <span className="text-[10px] bg-gray-800 text-gray-600 px-1.5 py-0.5 rounded">Login</span>}
              </button>
            );
          })}
        </div>

        {/* ── My Tickets ── */}
        {activeTab === 'my-tickets' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {!isAuthenticated ? (
              <div className="glass-card p-14 text-center">
                <RiTicketLine className="text-5xl text-gray-600 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">Log in to view your tickets</h3>
                <a href="/login" className="btn-primary mt-4 inline-flex">Login</a>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-base font-semibold text-white">
                    My Reservations
                    {myReservations.length > 0 && <span className="ml-2 badge-blue">{myReservations.length}</span>}
                  </h2>
                  <button onClick={loadMyReservations} disabled={isLoading} className="btn-secondary py-2 text-xs gap-1">
                    <RiRefreshLine className={isLoading ? 'animate-spin' : ''} /> Refresh
                  </button>
                </div>

                {isLoading && (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="glass-card p-5 animate-pulse space-y-3">
                        <div className="h-5 bg-rail-border/40 rounded w-2/3" />
                        <div className="h-14 bg-rail-border/30 rounded-xl" />
                        <div className="h-4 bg-rail-border/20 rounded w-1/2" />
                      </div>
                    ))}
                  </div>
                )}

                {listError && (
                  <div className="glass-card p-10 text-center">
                    <RiAlertLine className="text-3xl text-red-400 mx-auto mb-2" />
                    <p className="text-red-400 text-sm mb-4">{listError}</p>
                    <button onClick={loadMyReservations} className="btn-primary text-sm py-2">Retry</button>
                  </div>
                )}

                {!isLoading && !listError && myReservations.length === 0 && (
                  <div className="glass-card p-14 text-center">
                    <RiTicketLine className="text-5xl text-gray-600 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-white mb-1">No reservations yet</h3>
                    <p className="text-sm text-gray-500 mb-4">Book your first ticket to get started.</p>
                    <button onClick={() => setActiveTab('book')} className="btn-primary">
                      <RiAddLine /> Book a Ticket
                    </button>
                  </div>
                )}

                {!isLoading && !listError && myReservations.length > 0 && (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <AnimatePresence>
                      {myReservations.map(r => (
                        <ReservationCard 
                          key={r.pnr} 
                          r={r} 
                          onCancel={setCancelConfirm} 
                          onPay={setPayingFor} 
                        />
                      ))}
                    </AnimatePresence>
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* ── Book Ticket ── */}
        {activeTab === 'book' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {!isAuthenticated ? (
              <div className="glass-card p-14 text-center">
                <RiTicketLine className="text-5xl text-gray-600 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-2">Login Required</h3>
                <p className="text-gray-400 text-sm mb-4">Please log in to book tickets.</p>
                <a href="/login" className="btn-primary inline-flex">Login</a>
              </div>
            ) : (
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-white mb-5 flex items-center gap-2">
                  <RiAddLine className="text-emerald-400" /> Book a New Ticket
                </h2>
                <BookingForm onSuccess={handleBookSuccess} prefillTrain={prefillTrain} />
              </div>
            )}
          </motion.div>
        )}

        {/* ── PNR Lookup ── */}
        {activeTab === 'pnr-lookup' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card p-6 mb-6 max-w-lg">
              <h2 className="text-base font-semibold text-white mb-4 flex items-center gap-2">
                <RiSearchLine className="text-primary-400" /> Track by PNR Number
              </h2>
              <form onSubmit={handleLookupPnr} className="flex gap-3">
                <div className="flex-1 relative">
                  <RiInformationLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input
                    type="text"
                    value={pnrInput}
                    onChange={e => { setPnrInput(e.target.value); setPnrError(''); setPnrResult(null); }}
                    placeholder="Enter PNR number"
                    className="input-field pl-10 font-mono"
                  />
                </div>
                <button type="submit" disabled={isFindingPnr} className="btn-primary">
                  {isFindingPnr
                    ? <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                    : <RiSearchLine />}
                </button>
              </form>
              {pnrError && (
                <p className="text-red-400 text-sm mt-3 flex items-center gap-1">
                  <RiAlertLine /> {pnrError}
                </p>
              )}
            </div>
            {pnrResult && (
              <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="max-w-sm">
                <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
                  <RiCheckLine className="text-emerald-400" /> Reservation Found
                </h3>
                <ReservationCard r={pnrResult} onPay={setPayingFor} onCancel={setCancelConfirm} />
              </motion.div>
            )}
          </motion.div>
        )}
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {payingFor && (
          <PaymentModal
            reservation={payingFor}
            onClose={() => setPayingFor(null)}
            onSuccess={updated => { handlePaySuccess(updated); setPayingFor(null); }}
          />
        )}

        {cancelConfirm && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="glass-card p-8 max-w-sm w-full text-center"
            >
              <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
                <RiDeleteBinLine className="text-red-400 text-2xl" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Cancel Reservation?</h3>
              <p className="text-sm text-gray-500 mb-6">
                This will cancel the ticket for{' '}
                <span className="text-white font-medium">{cancelConfirm.trainName}</span>{' '}
                (PNR: <span className="font-mono">{cancelConfirm.pnr}</span>).
                This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button onClick={() => setCancelConfirm(null)} className="btn-secondary flex-1">Keep It</button>
                <button onClick={handleCancelConfirm} disabled={isCancelling} className="btn-danger flex-1">
                  {isCancelling
                    ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Cancelling…</>
                    : 'Yes, Cancel'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
