import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  RiTrainLine,
  RiSearchLine,
  RiAddLine,
  RiEditLine,
  RiDeleteBinLine,
  RiCloseLine,
  RiSaveLine,
  RiMapPinLine,
  RiTimeLine,
  RiMoneyDollarCircleLine,
  RiShieldUserLine,
  RiArrowRightLine,
  RiInformationLine,
  RiRefreshLine,
  RiCheckLine,
  RiAlertLine,
  RiTicketLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { trainService } from '../services/trainService';
import type { Train, TrainFormData } from '../types';

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

const emptyForm = (): TrainFormData => ({
  id: '', trainName: '', depTime: '', origin: '', destination: '', fare: '',
});

function validateForm(form: TrainFormData): string | null {
  if (!form.id.trim()) return 'Train ID is required.';
  if (!form.trainName.trim()) return 'Train name is required.';
  if (!form.origin.trim()) return 'Origin is required.';
  if (!form.destination.trim()) return 'Destination is required.';
  if (!form.depTime.trim()) return 'Departure time is required.';
  const fare = parseFloat(form.fare);
  if (isNaN(fare) || fare < 0) return 'Please enter a valid fare amount.';
  return null;
}

// ─────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────

function TrainCard({
  train, isAdmin, onEdit, onDelete, onBook,
}: {
  train: Train;
  isAdmin: boolean;
  onEdit: (t: Train) => void;
  onDelete: (t: Train) => void;
  onBook: (t: Train) => void;
}) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass-card p-5 flex flex-col gap-3 border border-rail-border/30 hover:border-primary-500/40 transition-all duration-300"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center flex-shrink-0">
            <RiTrainLine className="text-white text-lg" />
          </div>
          <div>
            <h3 className="font-semibold text-white text-sm leading-tight">{train.trainName}</h3>
            <span className="badge-blue text-[11px] mt-0.5"># {train.id}</span>
          </div>
        </div>
        {isAdmin && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              onClick={() => onEdit(train)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
              title="Edit train"
            >
              <RiEditLine className="text-base" />
            </button>
            <button
              onClick={() => onDelete(train)}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="Delete train"
            >
              <RiDeleteBinLine className="text-base" />
            </button>
          </div>
        )}
      </div>

      {/* Route */}
      <div className="flex items-center gap-3 bg-rail-darker/60 rounded-xl px-4 py-3">
        <div className="text-center flex-1">
          <p className="text-xs text-gray-500 mb-0.5">From</p>
          <p className="text-sm font-bold text-white uppercase tracking-wide">{train.origin}</p>
        </div>
        <div className="flex flex-col items-center text-gray-600">
          <RiArrowRightLine className="text-primary-500 text-lg" />
        </div>
        <div className="text-center flex-1">
          <p className="text-xs text-gray-500 mb-0.5">To</p>
          <p className="text-sm font-bold text-white uppercase tracking-wide">{train.destination}</p>
        </div>
      </div>

      {/* Meta */}
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span className="flex items-center gap-1.5">
          <RiTimeLine className="text-amber-400" />
          {train.depTime}
        </span>
        <span className="flex items-center gap-1.5 text-emerald-400 font-semibold text-sm">
          <RiMoneyDollarCircleLine />
          ₹ {train.fare.toLocaleString('en-IN')}
        </span>
      </div>

      {/* Book Button */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={() => onBook(train)}
        className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-500 hover:to-primary-400 text-white shadow-md shadow-primary-500/20 transition-all duration-200 mt-1"
      >
        <RiTicketLine className="text-base" />
        Book Now
      </motion.button>
    </motion.div>
  );
}

type ModalMode = 'add' | 'edit';

interface TrainFormModalProps {
  mode: ModalMode;
  initialData?: Train;
  onClose: () => void;
  onSuccess: () => void;
}

function TrainFormModal({ mode, initialData, onClose, onSuccess }: TrainFormModalProps) {
  const [form, setForm] = useState<TrainFormData>(
    initialData
      ? { ...initialData, fare: String(initialData.fare) }
      : emptyForm()
  );
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationError = validateForm(form);
    if (validationError) { setError(validationError); return; }
    setIsLoading(true);
    try {
      const payload: Train = { ...form, fare: parseFloat(form.fare) };
      if (mode === 'add') {
        await trainService.addTrain(payload);
      } else {
        await trainService.updateTrain(form.id, payload);
      }
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Operation failed.');
    } finally {
      setIsLoading(false);
    }
  };

  const fields: { name: keyof TrainFormData; label: string; placeholder: string; disabled?: boolean }[] = [
    { name: 'id', label: 'Train ID', placeholder: 'e.g. 12301', disabled: mode === 'edit' },
    { name: 'trainName', label: 'Train Name', placeholder: 'e.g. Rajdhani Express' },
    { name: 'origin', label: 'Origin Station', placeholder: 'e.g. New Delhi' },
    { name: 'destination', label: 'Destination Station', placeholder: 'e.g. Mumbai Central' },
    { name: 'depTime', label: 'Departure Time', placeholder: 'e.g. 16:30' },
    { name: 'fare', label: 'Fare (₹)', placeholder: 'e.g. 1250' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 20 }}
        className="glass-card p-8 w-full max-w-lg"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold font-poppins text-white">
              {mode === 'add' ? 'Add New Train' : 'Update Train'}
            </h2>
            <p className="text-sm text-gray-500 mt-0.5">
              {mode === 'add' ? 'Fill in the train details below' : `Editing Train #${initialData?.id}`}
            </p>
          </div>
          <button onClick={onClose} className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-500 hover:text-white hover:bg-white/10 transition-all">
            <RiCloseLine className="text-xl" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.name} className={f.name === 'trainName' ? 'col-span-2' : ''}>
                <label htmlFor={`modal-${f.name}`} className="input-label">{f.label}</label>
                <input
                  id={`modal-${f.name}`}
                  type={f.name === 'fare' ? 'number' : 'text'}
                  name={f.name}
                  value={form[f.name]}
                  onChange={handleChange}
                  placeholder={f.placeholder}
                  disabled={f.disabled}
                  min={f.name === 'fare' ? '0' : undefined}
                  step={f.name === 'fare' ? '0.01' : undefined}
                  className={`input-field ${f.disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                />
              </div>
            ))}
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl flex items-center gap-2"
            >
              <RiAlertLine className="flex-shrink-0" /> {error}
            </motion.div>
          )}

          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={isLoading} className="btn-primary flex-1">
              {isLoading
                ? <><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Saving...</>
                : <><RiSaveLine /> {mode === 'add' ? 'Add Train' : 'Save Changes'}</>
              }
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

interface DeleteConfirmModalProps {
  train: Train;
  onClose: () => void;
  onConfirm: () => void;
  isLoading: boolean;
}

function DeleteConfirmModal({ train, onClose, onConfirm, isLoading }: DeleteConfirmModalProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.9 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.9 }}
        className="glass-card p-8 w-full max-w-sm text-center"
      >
        <div className="w-14 h-14 bg-red-500/10 rounded-full flex items-center justify-center mx-auto mb-4 border border-red-500/20">
          <RiDeleteBinLine className="text-red-400 text-2xl" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Delete Train?</h3>
        <p className="text-sm text-gray-500 mb-6">
          Are you sure you want to delete <span className="text-white font-medium">{train.trainName}</span> (#{train.id})? This action cannot be undone.
        </p>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} disabled={isLoading} className="btn-danger flex-1">
            {isLoading
              ? <><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Deleting...</>
              : <><RiDeleteBinLine /> Delete</>
            }
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Page
// ─────────────────────────────────────────────────────────────

type ActiveTab = 'browse' | 'search' | 'find-by-id' | 'admin';

export default function TrainsPage() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleBookTrain = (train: Train) => {
    navigate('/reservations', { state: { train, tab: 'book' } });
  };

  // ── State ──
  const [activeTab, setActiveTab] = useState<ActiveTab>('browse');
  const [allTrains, setAllTrains] = useState<Train[]>([]);
  const [searchResults, setSearchResults] = useState<Train[]>([]);
  const [foundTrain, setFoundTrain] = useState<Train | null>(null);

  const [isLoadingList, setIsLoadingList] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [isFinding, setIsFinding] = useState(false);

  const [listError, setListError] = useState('');
  const [searchError, setSearchError] = useState('');
  const [findError, setFindError] = useState('');
  const [toastMsg, setToastMsg] = useState('');

  // Search by route
  const [origin, setOrigin] = useState('');
  const [destination, setDestination] = useState('');
  const [hasSearched, setHasSearched] = useState(false);

  // Find by ID
  const [findId, setFindId] = useState('');

  // Modals
  const [addModal, setAddModal] = useState(false);
  const [editTrain, setEditTrain] = useState<Train | null>(null);
  const [deleteTrain, setDeleteTrain] = useState<Train | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // ── Load all trains ──
  const loadAllTrains = useCallback(async () => {
    setIsLoadingList(true);
    setListError('');
    try {
      const trains = await trainService.getAllTrains();
      setAllTrains(trains);
    } catch (err: unknown) {
      setListError(err instanceof Error ? err.message : 'Failed to load trains.');
    } finally {
      setIsLoadingList(false);
    }
  }, []);

  useEffect(() => {
    loadAllTrains();
  }, [loadAllTrains]);

  // ── Toast helper ──
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3500);
  };

  // ── Search by route ──
  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !destination.trim()) { setSearchError('Please enter both origin and destination.'); return; }
    setIsSearching(true);
    setSearchError('');
    setHasSearched(true);
    try {
      const results = await trainService.getTrainsByRoute(origin.trim(), destination.trim());
      setSearchResults(results);
    } catch (err: unknown) {
      setSearchError(err instanceof Error ? err.message : 'Search failed.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // ── Find by ID ──
  const handleFindById = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!findId.trim()) { setFindError('Please enter a train ID.'); return; }
    setIsFinding(true);
    setFindError('');
    setFoundTrain(null);
    try {
      const train = await trainService.getTrainById(findId.trim());
      setFoundTrain(train ?? null);
      if (!train) setFindError('No train found with that ID.');
    } catch (err: unknown) {
      setFindError(err instanceof Error ? err.message : 'Train not found.');
    } finally {
      setIsFinding(false);
    }
  };

  // ── Delete ──
  const handleConfirmDelete = async () => {
    if (!deleteTrain) return;
    setIsDeleting(true);
    try {
      await trainService.deleteTrain(deleteTrain.id);
      setDeleteTrain(null);
      showToast(`Train "${deleteTrain.trainName}" deleted successfully.`);
      loadAllTrains();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setIsDeleting(false);
    }
  };

  // ── Tabs config ──
  const tabs: { id: ActiveTab; label: string; icon: React.ElementType; adminOnly?: boolean }[] = [
    { id: 'browse', label: 'All Trains', icon: RiTrainLine },
    { id: 'search', label: 'Search by Route', icon: RiSearchLine },
    { id: 'find-by-id', label: 'Find by ID', icon: RiInformationLine },
    ...(isAdmin ? [{ id: 'admin' as ActiveTab, label: 'Admin Panel', icon: RiShieldUserLine, adminOnly: true }] : []),
  ];

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative">
      {/* Background */}
      <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-primary-500/6 rounded-full blur-3xl pointer-events-none" />

      {/* Toast */}
      <AnimatePresence>
        {toastMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 z-50 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg"
          >
            <RiCheckLine className="text-emerald-400 text-base flex-shrink-0" />
            {toastMsg}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center shadow-glow-blue">
              <RiTrainLine className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-poppins text-white">Train Details</h1>
              <p className="text-gray-500 text-sm">Browse, search, and explore all available trains across India</p>
            </div>
          </div>
          {isAdmin && (
            <div className="inline-flex items-center gap-2 badge-gold mt-2">
              <RiShieldUserLine />
              Admin Mode — Add, Edit & Delete available
            </div>
          )}
        </motion.div>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 glass-card rounded-2xl mb-8 overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 flex-shrink-0 ${
                activeTab === tab.id
                  ? tab.adminOnly
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    : 'bg-primary-500/20 text-primary-300 border border-primary-500/30'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
              }`}
            >
              <tab.icon className="text-base" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* ── TAB: Browse All Trains ── */}
        {activeTab === 'browse' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">
                All Trains
                {allTrains.length > 0 && (
                  <span className="ml-2 badge-blue text-xs">{allTrains.length} trains</span>
                )}
              </h2>
              <button onClick={loadAllTrains} disabled={isLoadingList} className="btn-secondary py-2 px-3 text-xs gap-1.5">
                <RiRefreshLine className={isLoadingList ? 'animate-spin' : ''} />
                Refresh
              </button>
            </div>

            {isLoadingList && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="glass-card p-5 animate-pulse">
                    <div className="flex gap-3 mb-4">
                      <div className="w-10 h-10 bg-rail-border/50 rounded-xl" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-rail-border/50 rounded w-3/4" />
                        <div className="h-3 bg-rail-border/30 rounded w-1/3" />
                      </div>
                    </div>
                    <div className="h-14 bg-rail-border/30 rounded-xl mb-3" />
                    <div className="h-4 bg-rail-border/20 rounded w-1/2" />
                  </div>
                ))}
              </div>
            )}

            {listError && (
              <div className="glass-card p-6 text-center border-red-500/20">
                <RiAlertLine className="text-red-400 text-3xl mx-auto mb-2" />
                <p className="text-red-400 text-sm">{listError}</p>
                <button onClick={loadAllTrains} className="btn-primary mt-4 text-sm py-2">Retry</button>
              </div>
            )}

            {!isLoadingList && !listError && allTrains.length === 0 && (
              <div className="glass-card p-12 text-center">
                <RiTrainLine className="text-5xl text-gray-600 mx-auto mb-3" />
                <h3 className="text-lg font-semibold text-white mb-1">No trains found</h3>
                <p className="text-sm text-gray-500">
                  {isAdmin ? 'Use the Admin Panel to add new trains.' : 'Please check back later.'}
                </p>
                {isAdmin && (
                  <button onClick={() => { setActiveTab('admin'); setAddModal(true); }} className="btn-primary mt-4 text-sm">
                    <RiAddLine /> Add First Train
                  </button>
                )}
              </div>
            )}

            {!isLoadingList && !listError && allTrains.length > 0 && (
              <motion.div
                className="grid md:grid-cols-2 lg:grid-cols-3 gap-5"
                layout
              >
                <AnimatePresence>
                  {allTrains.map((train) => (
                    <TrainCard
                      key={train.id}
                      train={train}
                      isAdmin={isAdmin}
                      onEdit={(t) => { setEditTrain(t); setActiveTab('admin'); }}
                      onDelete={setDeleteTrain}
                      onBook={handleBookTrain}
                    />
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ── TAB: Search by Route ── */}
        {activeTab === 'search' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card p-8 mb-8">
              <h2 className="text-lg font-semibold text-white mb-5">Search Trains by Route</h2>
              <form onSubmit={handleSearch} className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="input-label">Origin Station</label>
                  <div className="relative">
                    <RiMapPinLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      value={origin}
                      onChange={(e) => { setOrigin(e.target.value); setSearchError(''); }}
                      placeholder="e.g. New Delhi"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div>
                  <label className="input-label">Destination Station</label>
                  <div className="relative">
                    <RiMapPinLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => { setDestination(e.target.value); setSearchError(''); }}
                      placeholder="e.g. Mumbai Central"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <div className="flex items-end">
                  <button type="submit" disabled={isSearching} className="btn-primary w-full">
                    {isSearching
                      ? <><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Searching...</>
                      : <><RiSearchLine /> Search</>
                    }
                  </button>
                </div>
              </form>
              {searchError && <p className="text-red-400 text-sm mt-3">{searchError}</p>}
            </div>

            {hasSearched && !isSearching && (
              <>
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-base font-semibold text-white">
                    Results for <span className="gradient-text">{origin} → {destination}</span>
                  </h3>
                  <span className="badge-blue">{searchResults.length} found</span>
                </div>
                {searchResults.length === 0 ? (
                  <div className="glass-card p-10 text-center">
                    <RiSearchLine className="text-4xl text-gray-600 mx-auto mb-2" />
                    <p className="text-gray-400">No trains found for this route.</p>
                  </div>
                ) : (
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {searchResults.map((train) => (
                      <TrainCard key={train.id} train={train} isAdmin={isAdmin} onEdit={(t) => setEditTrain(t)} onDelete={setDeleteTrain} onBook={handleBookTrain} />
                    ))}
                  </div>
                )}
              </>
            )}
          </motion.div>
        )}

        {/* ── TAB: Find by ID ── */}
        {activeTab === 'find-by-id' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card p-8 mb-8">
              <h2 className="text-lg font-semibold text-white mb-5">Find Train by ID</h2>
              <form onSubmit={handleFindById} className="flex gap-4 items-end">
                <div className="flex-1">
                  <label className="input-label">Train ID</label>
                  <div className="relative">
                    <RiInformationLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input
                      type="text"
                      value={findId}
                      onChange={(e) => { setFindId(e.target.value); setFindError(''); setFoundTrain(null); }}
                      placeholder="e.g. 12301"
                      className="input-field pl-10"
                    />
                  </div>
                </div>
                <button type="submit" disabled={isFinding} className="btn-primary">
                  {isFinding
                    ? <><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Finding...</>
                    : <><RiSearchLine /> Find Train</>
                  }
                </button>
              </form>
              {findError && <p className="text-red-400 text-sm mt-3">{findError}</p>}
            </div>

            {foundTrain && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <h3 className="text-base font-semibold text-white mb-4">Train Found</h3>
                <div className="max-w-md">
                  <TrainCard train={foundTrain} isAdmin={isAdmin} onEdit={setEditTrain} onDelete={setDeleteTrain} onBook={handleBookTrain} />
                </div>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* ── TAB: Admin Panel ── */}
        {activeTab === 'admin' && isAdmin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Admin Header */}
            <div className="glass-card p-6 mb-6 border-amber-500/20">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/20 flex items-center justify-center">
                    <RiShieldUserLine className="text-amber-400 text-xl" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white">Admin Control Panel</h2>
                    <p className="text-xs text-gray-500">Manage all train records in the system</p>
                  </div>
                </div>
                <button onClick={() => setAddModal(true)} className="btn-primary">
                  <RiAddLine /> Add New Train
                </button>
              </div>
            </div>

            {/* Admin Table */}
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-rail-border/40 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-300">
                  Train Records <span className="badge-blue ml-2">{allTrains.length}</span>
                </h3>
                <button onClick={loadAllTrains} disabled={isLoadingList} className="text-xs text-gray-500 hover:text-gray-300 flex items-center gap-1 transition-colors">
                  <RiRefreshLine className={isLoadingList ? 'animate-spin' : ''} /> Refresh
                </button>
              </div>

              {isLoadingList ? (
                <div className="p-8 text-center">
                  <div className="w-8 h-8 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin mx-auto" />
                </div>
              ) : allTrains.length === 0 ? (
                <div className="p-12 text-center">
                  <RiTrainLine className="text-4xl text-gray-600 mx-auto mb-3" />
                  <p className="text-gray-500 text-sm">No trains found. Add the first one!</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b border-rail-border/30">
                        <th className="px-6 py-3 font-medium">ID</th>
                        <th className="px-6 py-3 font-medium">Train Name</th>
                        <th className="px-6 py-3 font-medium">Origin</th>
                        <th className="px-6 py-3 font-medium">Destination</th>
                        <th className="px-6 py-3 font-medium">Dep. Time</th>
                        <th className="px-6 py-3 font-medium">Fare</th>
                        <th className="px-6 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allTrains.map((train, idx) => (
                        <motion.tr
                          key={train.id}
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.03 }}
                          className="border-b border-rail-border/20 hover:bg-white/3 transition-colors group"
                        >
                          <td className="px-6 py-4 font-mono text-primary-400 text-xs">{train.id}</td>
                          <td className="px-6 py-4 font-medium text-white">{train.trainName}</td>
                          <td className="px-6 py-4 text-gray-400">{train.origin}</td>
                          <td className="px-6 py-4 text-gray-400">{train.destination}</td>
                          <td className="px-6 py-4">
                            <span className="flex items-center gap-1 text-amber-400">
                              <RiTimeLine className="text-xs" /> {train.depTime}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-emerald-400 font-semibold">₹ {train.fare.toLocaleString('en-IN')}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setEditTrain(train)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
                                title="Edit"
                              >
                                <RiEditLine />
                              </button>
                              <button
                                onClick={() => setDeleteTrain(train)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                title="Delete"
                              >
                                <RiDeleteBinLine />
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* Access denied for admin tab if not admin */}
        {activeTab === 'admin' && !isAdmin && (
          <div className="glass-card p-12 text-center border-red-500/10">
            <RiShieldUserLine className="text-4xl text-red-400 mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-white mb-1">Access Denied</h3>
            <p className="text-sm text-gray-500">Admin privileges are required to manage trains.</p>
          </div>
        )}
      </div>

      {/* ── Modals ── */}
      <AnimatePresence>
        {addModal && (
          <TrainFormModal
            mode="add"
            onClose={() => setAddModal(false)}
            onSuccess={() => { showToast('Train added successfully!'); loadAllTrains(); }}
          />
        )}
        {editTrain && (
          <TrainFormModal
            mode="edit"
            initialData={editTrain}
            onClose={() => setEditTrain(null)}
            onSuccess={() => { showToast(`Train "${editTrain.trainName}" updated successfully!`); loadAllTrains(); }}
          />
        )}
        {deleteTrain && (
          <DeleteConfirmModal
            train={deleteTrain}
            onClose={() => setDeleteTrain(null)}
            onConfirm={handleConfirmDelete}
            isLoading={isDeleting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
