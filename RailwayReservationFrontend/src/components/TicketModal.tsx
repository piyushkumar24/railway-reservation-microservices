import { motion } from 'framer-motion';
import {
  RiCloseLine, RiDownloadLine, RiTrainLine, RiUserLine,
  RiMapPinLine, RiCalendarLine, RiTicketLine, RiShieldCheckLine
} from 'react-icons/ri';
import type { Reservation } from '../types';
import '../index.css'; // ensure styles are imported if needed

interface TicketModalProps {
  reservation: Reservation;
  onClose: () => void;
}

export default function TicketModal({ reservation, onClose }: TicketModalProps) {
  // Generate deterministic pseudo-random seat number
  const pnr = reservation.pnr || 0;
  const coach = String.fromCharCode(65 + (pnr % 10)); // A-J
  const seat = (pnr % 50) + 1; // 1-50
  const seatNumber = `${coach}-${seat}`;

  const handlePrint = () => {
    window.print();
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      {/* 
        The "ticket-print-container" ensures only this section is printed 
        when window.print() is called. We'll add the CSS rules in index.css 
      */}
      <div className="w-full max-w-2xl relative">
        {/* Controls - Hidden during print */}
        <div className="flex justify-between items-center mb-4 print:hidden">
          <h2 className="text-xl font-bold text-white font-poppins">E-Ticket</h2>
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              className="btn-primary py-2 px-4 text-sm"
            >
              <RiDownloadLine /> Download PDF
            </button>
            <button
              onClick={onClose}
              className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-xl transition-all"
            >
              <RiCloseLine className="text-xl" />
            </button>
          </div>
        </div>

        {/* The Ticket Itself */}
        <motion.div
          initial={{ scale: 0.95, y: 20 }}
          animate={{ scale: 1, y: 0 }}
          className="ticket-print-container bg-white rounded-3xl overflow-hidden shadow-2xl flex flex-col md:flex-row relative text-rail-dark"
        >
          {/* Main Ticket Area */}
          <div className="p-8 md:w-2/3 border-b md:border-b-0 md:border-r border-gray-200 border-dashed relative">
            
            {/* Header */}
            <div className="flex justify-between items-start mb-6">
              <div>
                <div className="flex items-center gap-2 text-violet-600 mb-1">
                  <RiTrainLine className="text-2xl" />
                  <span className="font-poppins font-black tracking-wider text-xl uppercase">Railways</span>
                </div>
                <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold ml-8">E-Ticket</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold mb-0.5">PNR Number</p>
                <p className="font-mono text-xl font-bold text-gray-900">{reservation.pnr}</p>
              </div>
            </div>

            {/* Journey Grid */}
            <div className="grid grid-cols-5 gap-4 items-center mb-8 bg-gray-50 rounded-2xl p-4 border border-gray-100">
              <div className="col-span-2">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                  <RiMapPinLine className="text-emerald-500" /> Origin
                </p>
                <p className="font-bold text-lg text-gray-900 uppercase truncate" title={reservation.origin}>{reservation.origin}</p>
              </div>
              
              <div className="col-span-1 flex flex-col items-center justify-center">
                <div className="w-full flex items-center">
                  <div className="h-px bg-gray-300 flex-1"></div>
                  <RiTrainLine className="text-violet-400 mx-2" />
                  <div className="h-px bg-gray-300 flex-1"></div>
                </div>
              </div>

              <div className="col-span-2 text-right">
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1 justify-end">
                  <RiMapPinLine className="text-rose-500" /> Destination
                </p>
                <p className="font-bold text-lg text-gray-900 uppercase truncate" title={reservation.destination}>{reservation.destination}</p>
              </div>
            </div>

            {/* Info Grid */}
            <div className="grid grid-cols-2 gap-y-6 gap-x-4">
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                  <RiUserLine /> Passenger Name
                </p>
                <p className="font-bold text-gray-900">{reservation.name}</p>
                <p className="text-xs text-gray-600 mt-0.5">{reservation.age} Yrs · {reservation.sex}</p>
              </div>
              
              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                  <RiCalendarLine /> Journey Date
                </p>
                <p className="font-bold text-gray-900">
                  {reservation.journeyDate ? new Date(reservation.journeyDate).toLocaleDateString('en-IN', {
                    weekday: 'short', year: 'numeric', month: 'short', day: 'numeric'
                  }) : 'N/A'}
                </p>
              </div>

              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                  <RiTrainLine /> Train
                </p>
                <p className="font-bold text-gray-900">{reservation.trainName}</p>
                <p className="text-xs text-gray-600 font-mono mt-0.5">ID: {reservation.trainId}</p>
              </div>

              <div>
                <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-1 flex items-center gap-1">
                  <RiTicketLine /> Class
                </p>
                <p className="font-bold text-gray-900">{reservation.className}</p>
              </div>
            </div>
          </div>

          {/* Sidebar / Stub Area */}
          <div className="p-8 md:w-1/3 bg-gray-50 flex flex-col justify-between">
            <div>
              <div className="text-center mb-8">
                <p className="text-xs text-gray-500 uppercase font-bold tracking-widest mb-1">Seat Number</p>
                <div className="inline-block bg-violet-100 text-violet-700 px-6 py-2 rounded-xl font-bold text-2xl font-mono border border-violet-200">
                  {seatNumber}
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-0.5">Status</p>
                  <p className="font-bold text-emerald-600 flex items-center gap-1">
                    <RiShieldCheckLine /> Confirmed
                  </p>
                </div>
                
                <div>
                  <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-0.5">Amount Paid</p>
                  <p className="font-bold text-gray-900">₹{reservation.totalAmount?.toLocaleString('en-IN')}</p>
                </div>

                {reservation.paymentId && (
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase font-bold tracking-wider mb-0.5">Txn ID</p>
                    <p className="text-xs font-mono text-gray-600 break-all">{reservation.paymentId}</p>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200 flex flex-col items-center justify-center opacity-40">
              {/* Fake Barcode */}
              <div className="w-full h-12 flex justify-between items-center">
                {[...Array(40)].map((_, i) => (
                  <div key={i} className="bg-gray-900 h-full" style={{ width: `${Math.random() * 3 + 1}px` }}></div>
                ))}
              </div>
              <p className="text-[8px] font-mono mt-1 tracking-widest text-center">{reservation.pnr}</p>
            </div>
            
            {/* Cutout circles */}
            <div className="hidden md:block absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-black/80 rounded-full print:hidden"></div>
            <div className="hidden md:block absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full hidden print:block"></div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
