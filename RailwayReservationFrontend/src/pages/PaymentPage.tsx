import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  RiMoneyDollarCircleLine, RiSearchLine, RiShieldCheckLine, RiAlertLine,
  RiCheckLine, RiBankCardLine, RiHashtag, RiCloseLine,
} from 'react-icons/ri';
import { AnimatePresence } from 'framer-motion';
import { reservationService } from '../services/reservationService';
import TicketModal from '../components/TicketModal';
import type { Reservation } from '../types';

type PaymentSearchMode = 'stripe-id' | 'pnr';

const STATUS_COLORS: Record<string, string> = {
  PENDING: 'badge-yellow',
  SUCCESS: 'badge-green',
  FAILED: 'badge-red',
  REFUNDED: 'badge-blue',
};

function PaymentCard({ reservation, onViewTicket }: { reservation: Reservation, onViewTicket: () => void }) {
  const isPaid = reservation.status === 'PAID';
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 space-y-4"
    >
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-bold text-white font-poppins">Reservation #{reservation.id}</span>
            <span className={STATUS_COLORS[reservation.status] ?? 'badge-gray'}>{reservation.status}</span>
          </div>
          {reservation.paymentId && (
            <p className="text-xs font-mono text-gray-500 truncate max-w-xs">{reservation.paymentId}</p>
          )}
        </div>
        <div className="text-right">
          <p className="text-xl font-bold text-emerald-400">
            ₹{reservation.totalAmount?.toLocaleString('en-IN') ?? 0}
          </p>
          <p className="text-xs text-gray-600">INR</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        {reservation.userEmail && (
          <div className="bg-rail-darker/60 rounded-xl px-3 py-2">
            <p className="text-xs text-gray-600 mb-0.5">Email</p>
            <p className="text-gray-300 text-xs truncate">{reservation.userEmail}</p>
          </div>
        )}
        {reservation.pnr && (
          <div className="bg-rail-darker/60 rounded-xl px-3 py-2">
            <p className="text-xs text-gray-600 mb-0.5">PNR</p>
            <p className="text-gray-300 font-mono text-xs">{reservation.pnr}</p>
          </div>
        )}
        <div className="col-span-2 bg-rail-darker/60 rounded-xl px-3 py-2">
          <p className="text-xs text-gray-600 mb-0.5">Description</p>
          <p className="text-gray-300 text-xs">Ticket for {reservation.trainName} ({reservation.origin} to {reservation.destination})</p>
        </div>
        {reservation.createdAt && (
          <div className="bg-rail-darker/60 rounded-xl px-3 py-2">
            <p className="text-xs text-gray-600 mb-0.5">Date</p>
            <p className="text-gray-300 text-xs">{new Date(reservation.createdAt).toLocaleDateString('en-IN')}</p>
          </div>
        )}
      </div>

      {isPaid && (
        <div className="flex items-center justify-between gap-2 mt-2">
          <div className="flex items-center gap-2 text-emerald-400 text-xs bg-emerald-500/10 border border-emerald-500/20 rounded-xl px-3 py-2 flex-1">
            <RiCheckLine className="flex-shrink-0" />
            Payment confirmed and processed successfully
          </div>
          <button 
            onClick={onViewTicket}
            className="btn-primary py-2 px-4 text-xs flex-shrink-0"
          >
            View Ticket
          </button>
        </div>
      )}
    </motion.div>
  );
}

export default function PaymentPage() {
  const [mode, setMode] = useState<PaymentSearchMode>('pnr');
  const [inputValue, setInputValue] = useState('');
  const [result, setResult] = useState<Reservation | null>(null);
  const [viewingTicket, setViewingTicket] = useState<Reservation | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const modes: { id: PaymentSearchMode; label: string; icon: React.ElementType; placeholder: string }[] = [
    { id: 'pnr', label: 'By PNR', icon: RiHashtag, placeholder: 'Enter PNR number' },
    { id: 'stripe-id', label: 'By Stripe ID', icon: RiBankCardLine, placeholder: 'ch_xxxxxxxxxx' },
  ];

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) { setError('Please enter a search value.'); return; }
    setIsLoading(true); setError(''); setResult(null);
    try {
      let reservation: Reservation;
      if (mode === 'pnr') {
        reservation = await reservationService.getReservationByPnrForPayment(Number(inputValue.trim()));
      } else {
        reservation = await reservationService.getReservationByPaymentId(inputValue.trim());
      }
      setResult(reservation);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Payment not found.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative">
      <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-violet-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-4xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-violet-700 rounded-2xl flex items-center justify-center shadow-lg shadow-violet-500/20">
              <RiMoneyDollarCircleLine className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-poppins text-white">Payment Gateway</h1>
              <p className="text-sm text-gray-500">Retrieve and track payment records</p>
            </div>
          </div>
        </motion.div>

        {/* Info banner */}
        <div className="glass-card p-5 mb-8 border-violet-500/20">
          <div className="flex items-start gap-3">
            <RiShieldCheckLine className="text-violet-400 text-xl flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-white mb-1">Secure Payment Lookup</p>
              <p className="text-xs text-gray-500">
                Payments are processed via <span className="text-violet-400">Stripe</span>. You can retrieve payment records by your PNR number, Stripe charge ID, or internal payment ID.
              </p>
            </div>
          </div>
        </div>

        {/* Search Modes */}
        <div className="flex items-center gap-1 p-1 glass-card rounded-2xl mb-6">
          {modes.map(m => (
            <button
              key={m.id}
              onClick={() => { setMode(m.id); setResult(null); setError(''); setInputValue(''); }}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex-1 justify-center ${
                mode === m.id
                  ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
              }`}
            >
              <m.icon className="text-base" />{m.label}
            </button>
          ))}
        </div>

        {/* Search form */}
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-6 mb-6"
        >
          <h3 className="text-sm font-semibold text-white mb-4">
            {modes.find(m => m.id === mode)?.label} Lookup
          </h3>
          <form onSubmit={handleSearch} className="flex gap-3">
            <div className="flex-1 relative">
              <RiSearchLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="text"
                value={inputValue}
                onChange={e => { setInputValue(e.target.value); setError(''); setResult(null); }}
                placeholder={modes.find(m => m.id === mode)?.placeholder}
                className="input-field pl-10 font-mono"
              />
            </div>
            <button type="submit" disabled={isLoading} className="btn-primary px-6">
              {isLoading
                ? <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                : <RiSearchLine />
              }
            </button>
          </form>
          {error && (
            <p className="text-red-400 text-sm mt-3 flex items-center gap-1.5">
              <RiAlertLine /> {error}
            </p>
          )}
        </motion.div>

        {/* Result */}
        {result && (
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-white">Payment Found</h3>
              <button onClick={() => setResult(null)} className="text-gray-600 hover:text-gray-400 text-sm flex items-center gap-1">
                <RiCloseLine /> Clear
              </button>
            </div>
            <div className="max-w-lg">
              <PaymentCard reservation={result} onViewTicket={() => setViewingTicket(result)} />
            </div>
          </div>
        )}

        {/* How it works */}
        <div className="grid sm:grid-cols-3 gap-4 mt-10">
          {[
            { icon: RiHashtag, title: 'By PNR', desc: 'Find the payment record linked to your reservation PNR number.', color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/20' },
            { icon: RiBankCardLine, title: 'By Stripe ID', desc: "Use the Stripe charge ID (starts with 'ch_') from your receipt.", color: 'text-violet-400', bg: 'bg-violet-500/10 border-violet-500/20' },
          ].map(card => (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className={`glass-card p-5 border ${card.bg}`}
            >
              <card.icon className={`text-2xl mb-3 ${card.color}`} />
              <h4 className="text-sm font-semibold text-white mb-1">{card.title}</h4>
              <p className="text-xs text-gray-500">{card.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {viewingTicket && (
          <TicketModal 
            reservation={viewingTicket} 
            onClose={() => setViewingTicket(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
