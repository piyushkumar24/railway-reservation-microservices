import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiShieldUserLine, RiUserLine, RiEditLine, RiDeleteBinLine, RiCloseLine,
  RiSaveLine, RiAlertLine, RiCheckLine, RiRefreshLine, RiMoneyDollarCircleLine,
  RiGroupLine, RiTicketLine, RiSearchLine, RiLockPasswordLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { adminService } from '../services/adminService';
import type { User, UpdateUserRequest } from '../types';
import { reservationService } from '../services/reservationService';
import type { Reservation } from '../types';

// ─── Stat Card ─────────────────────────────────────────────
function StatCard({
  icon: Icon, label, value, sub, color,
}: { icon: React.ElementType; label: string; value: string | number; sub?: string; color: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 flex items-start gap-4"
    >
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="text-xl text-white" />
      </div>
      <div>
        <p className="text-xs text-gray-500 mb-1">{label}</p>
        <p className="text-2xl font-bold font-poppins text-white">{value}</p>
        {sub && <p className="text-xs text-gray-600 mt-0.5">{sub}</p>}
      </div>
    </motion.div>
  );
}

// ─── Edit User Modal ────────────────────────────────────────
function EditUserModal({
  user, onClose, onSuccess,
}: { user: User; onClose: () => void; onSuccess: () => void }) {
  const [form, setForm] = useState<UpdateUserRequest>({
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    password: '',
    phoneNumber: user.phoneNumber,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const set = (k: keyof UpdateUserRequest, v: string) => {
    setForm(f => ({ ...f, [k]: v }));
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) { setError('Name fields are required.'); return; }
    if (!form.email.trim()) { setError('Email is required.'); return; }
    if (!form.password || form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (!form.phoneNumber.match(/^\d{10}$/)) { setError('Phone must be 10 digits.'); return; }

    setIsLoading(true);
    try {
      await adminService.updateUser(user.id, form);
      onSuccess();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        initial={{ scale: 0.9, y: 16 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9 }}
        className="glass-card p-8 w-full max-w-md"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-bold text-white font-poppins">Edit User</h2>
            <p className="text-xs text-gray-500 mt-0.5">ID #{user.id} · {user.email}</p>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-white hover:bg-white/10 transition-all">
            <RiCloseLine className="text-xl" />
          </button>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="input-label">First Name</label>
              <input value={form.firstName} onChange={e => set('firstName', e.target.value)} className="input-field" placeholder="First name" />
            </div>
            <div>
              <label className="input-label">Last Name</label>
              <input value={form.lastName} onChange={e => set('lastName', e.target.value)} className="input-field" placeholder="Last name" />
            </div>
          </div>
          <div>
            <label className="input-label">Email</label>
            <input type="email" value={form.email} onChange={e => set('email', e.target.value)} className="input-field" placeholder="Email address" />
          </div>
          <div>
            <label className="input-label">Phone Number</label>
            <input value={form.phoneNumber} onChange={e => set('phoneNumber', e.target.value)} className="input-field" placeholder="10-digit phone" maxLength={10} />
          </div>
          <div>
            <label className="input-label">New Password</label>
            <div className="relative">
              <RiLockPasswordLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
              <input
                type="password"
                value={form.password}
                onChange={e => set('password', e.target.value)}
                className="input-field pl-10"
                placeholder="Set new password (min 6 chars)"
              />
            </div>
          </div>
          {error && (
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-400 text-sm flex items-center gap-1.5">
              <RiAlertLine className="flex-shrink-0" /> {error}
            </motion.p>
          )}
          <div className="flex gap-3 pt-1">
            <button type="submit" disabled={isLoading} className="btn-primary flex-1">
              {isLoading
                ? <><svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Saving...</>
                : <><RiSaveLine /> Save Changes</>
              }
            </button>
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
}

// ─── Delete Confirm Modal ──────────────────────────────────
function DeleteUserModal({
  user, onClose, onConfirm, isLoading,
}: { user: User; onClose: () => void; onConfirm: () => void; isLoading: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
    >
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="glass-card p-8 max-w-sm w-full text-center">
        <div className="w-14 h-14 bg-red-500/10 border border-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <RiDeleteBinLine className="text-red-400 text-2xl" />
        </div>
        <h3 className="text-lg font-bold text-white mb-2">Delete User?</h3>
        <p className="text-sm text-gray-500 mb-6">
          Delete account for <span className="text-white font-medium">{user.firstName} {user.lastName}</span>
          <br /><span className="text-gray-600 text-xs">{user.email}</span>
        </p>
        <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl px-3 py-2 text-xs text-amber-400 mb-5">
          Note: The UserService doesn't have a delete endpoint. This will mark the account as inactive if supported.
        </div>
        <div className="flex gap-3">
          <button onClick={onClose} className="btn-secondary flex-1">Cancel</button>
          <button onClick={onConfirm} disabled={isLoading} className="btn-danger flex-1">
            {isLoading ? 'Deleting...' : <><RiDeleteBinLine /> Delete</>}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Main Dashboard ─────────────────────────────────────────
type AdminTab = 'overview' | 'users' | 'reservations';

export default function AdminDashboard() {
  const { isAdmin, user: adminUser } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');

  // Users
  const [users, setUsers] = useState<User[]>([]);
  const [isLoadingUsers, setIsLoadingUsers] = useState(false);
  const [usersError, setUsersError] = useState('');
  const [userSearch, setUserSearch] = useState('');

  // Reservations (all user's, fetched from backend)
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoadingRes, setIsLoadingRes] = useState(false);

  // Modals
  const [editUser, setEditUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Toast
  const [toast, setToast] = useState('');
  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 3500); };

  // Stats
  const totalTickets = reservations.length;
  const paidCount = reservations.filter(r => r.status === 'PAID').length;
  const totalRevenue = reservations.filter(r => r.status === 'PAID').reduce((s, r) => s + (r.totalAmount || 0), 0);
  const pendingCount = reservations.filter(r => r.status === 'PENDING').length;
  const failedCount = reservations.filter(r => r.status === 'FAILED').length;
  const uniquePassengers = new Set(reservations.map(r => r.userEmail)).size;

  const loadUsers = useCallback(async () => {
    setIsLoadingUsers(true); setUsersError('');
    try {
      const fetched = await adminService.fetchUsers(100);
      setUsers(fetched);
    } catch (err: unknown) {
      setUsersError(err instanceof Error ? err.message : 'Failed to load users.');
    } finally {
      setIsLoadingUsers(false);
    }
  }, []);

  const loadReservations = useCallback(async () => {
    setIsLoadingRes(true);
    try {
      const res = await reservationService.getAllReservations();
      setReservations(res);
    } catch {
      // non-critical
    } finally {
      setIsLoadingRes(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) { loadUsers(); loadReservations(); }
  }, [isAdmin, loadUsers, loadReservations]);

  const handleDeleteConfirm = async () => {
    if (!deleteUser) return;
    setIsDeleting(true);
    try {
      // UserService has no delete — we just remove from local display and show a note
      setUsers(u => u.filter(x => x.id !== deleteUser.id));
      setDeleteUser(null);
      showToast(`User ${deleteUser.email} removed from view. Note: UserService has no delete endpoint.`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setIsDeleting(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.firstName.toLowerCase().includes(userSearch.toLowerCase()) ||
    u.lastName.toLowerCase().includes(userSearch.toLowerCase())
  );

  const tabs: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: 'overview', label: 'Overview', icon: RiShieldUserLine },
    { id: 'users', label: `Users (${users.length})`, icon: RiGroupLine },
    { id: 'reservations', label: 'Reservations', icon: RiTicketLine },
  ];

  if (!isAdmin) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-card p-12 text-center max-w-sm">
          <RiShieldUserLine className="text-5xl text-red-400 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
          <p className="text-sm text-gray-500">Admin privileges required.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4 relative">
      <div className="absolute inset-0 bg-hero-gradient pointer-events-none" />
      <div className="absolute top-1/4 right-0 w-[500px] h-[500px] bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-20 right-4 z-50 bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-sm px-5 py-3 rounded-xl flex items-center gap-2 shadow-lg max-w-sm"
          >
            <RiCheckLine className="flex-shrink-0 text-emerald-400" /> {toast}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative z-10 max-w-7xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-700 rounded-2xl flex items-center justify-center shadow-lg shadow-amber-500/20">
              <RiShieldUserLine className="text-white text-xl" />
            </div>
            <div>
              <h1 className="text-3xl font-bold font-poppins text-white">Admin Dashboard</h1>
              <p className="text-sm text-gray-500">Welcome, {adminUser?.firstName} — full system control</p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 badge-gold mt-1">
            <RiShieldUserLine className="text-xs" /> Administrator Access
          </span>
        </motion.div>

        {/* Tabs */}
        <div className="flex items-center gap-1 p-1 glass-card rounded-2xl mb-8 overflow-x-auto">
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all flex-shrink-0 ${
                tab === t.id
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                  : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
              }`}
            >
              <t.icon className="text-base" /> {t.label}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW ── */}
        {tab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
            {/* Stats grid */}
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <StatCard icon={RiTicketLine} label="Total Tickets" value={totalTickets} sub="All reservations" color="bg-gradient-to-br from-primary-500 to-primary-700" />
              <StatCard icon={RiGroupLine} label="Registered Users" value={users.length} sub="Accounts in system" color="bg-gradient-to-br from-violet-500 to-violet-700" />
              <StatCard icon={RiCheckLine} label="Paid Tickets" value={paidCount} sub="Confirmed reservations" color="bg-gradient-to-br from-emerald-500 to-emerald-700" />
              <StatCard icon={RiMoneyDollarCircleLine} label="Total Revenue" value={`₹${totalRevenue.toLocaleString('en-IN')}`} sub="From paid bookings" color="bg-gradient-to-br from-amber-500 to-amber-700" />
              <StatCard icon={RiAlertLine} label="Pending Payments" value={pendingCount} sub="Awaiting payment" color="bg-gradient-to-br from-yellow-500 to-yellow-700" />
              <StatCard icon={RiDeleteBinLine} label="Failed / Cancelled" value={failedCount} sub={`${uniquePassengers} unique passengers`} color="bg-gradient-to-br from-red-500 to-red-700" />
            </div>

            {/* Recent Users */}
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-rail-border/40 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Recent Users</h3>
                <button onClick={() => setTab('users')} className="text-xs text-primary-400 hover:text-primary-300">View all →</button>
              </div>
              <div className="divide-y divide-rail-border/20">
                {users.slice(0, 5).map(u => (
                  <div key={u.id} className="px-6 py-3 flex items-center justify-between hover:bg-white/2 transition-colors">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-xl bg-primary-500/15 flex items-center justify-center text-primary-400 text-sm font-bold">
                        {u.firstName?.[0]}
                      </div>
                      <div>
                        <p className="text-sm text-white">{u.firstName} {u.lastName}</p>
                        <p className="text-xs text-gray-500">{u.email}</p>
                      </div>
                    </div>
                    <span className="text-xs text-gray-600">#{u.id}</span>
                  </div>
                ))}
                {users.length === 0 && !isLoadingUsers && (
                  <div className="px-6 py-8 text-center text-sm text-gray-600">No users found. Is UserService running?</div>
                )}
              </div>
            </div>

            {/* Recent Reservations */}
            <div className="glass-card overflow-hidden">
              <div className="px-6 py-4 border-b border-rail-border/40 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-white">Recent Reservations</h3>
                <button onClick={() => setTab('reservations')} className="text-xs text-emerald-400 hover:text-emerald-300">View all →</button>
              </div>
              {isLoadingRes ? (
                <div className="p-8 text-center"><div className="w-6 h-6 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin mx-auto" /></div>
              ) : reservations.length === 0 ? (
                <div className="px-6 py-8 text-center text-sm text-gray-600">No reservation data available.</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="text-left text-gray-600 border-b border-rail-border/30">
                        <th className="px-6 py-3">PNR</th>
                        <th className="px-6 py-3">Passenger</th>
                        <th className="px-6 py-3">Route</th>
                        <th className="px-6 py-3">Amount</th>
                        <th className="px-6 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.slice(0, 8).map(r => (
                        <tr key={r.pnr} className="border-b border-rail-border/10 hover:bg-white/2 transition-colors">
                          <td className="px-6 py-3 font-mono text-primary-400">{r.pnr}</td>
                          <td className="px-6 py-3 text-gray-300">{r.name}</td>
                          <td className="px-6 py-3 text-gray-500">{r.origin} → {r.destination}</td>
                          <td className="px-6 py-3 text-emerald-400 font-semibold">₹{r.totalAmount?.toLocaleString('en-IN')}</td>
                          <td className="px-6 py-3">
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                              r.status === 'PAID' ? 'bg-emerald-500/15 text-emerald-400' :
                              r.status === 'PENDING' ? 'bg-amber-500/15 text-amber-400' :
                              r.status === 'CANCELLED' ? 'bg-gray-500/15 text-gray-400' :
                              'bg-red-500/15 text-red-400'}`}>{r.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ── USERS ── */}
        {tab === 'users' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <h2 className="text-base font-semibold text-white">
                User Management <span className="text-gray-600 font-normal text-sm ml-2">{users.length} accounts</span>
              </h2>
              <div className="flex items-center gap-3">
                <div className="relative">
                  <RiSearchLine className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 text-sm" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={e => setUserSearch(e.target.value)}
                    placeholder="Search users..."
                    className="input-field pl-9 py-2 text-sm"
                  />
                </div>
                <button onClick={loadUsers} disabled={isLoadingUsers} className="btn-secondary py-2 px-3 text-xs gap-1">
                  <RiRefreshLine className={isLoadingUsers ? 'animate-spin' : ''} /> Refresh
                </button>
              </div>
            </div>

            {usersError && (
              <div className="glass-card p-6 text-center border-red-500/20">
                <RiAlertLine className="text-red-400 text-3xl mx-auto mb-2" />
                <p className="text-red-400 text-sm">{usersError}</p>
              </div>
            )}

            <div className="glass-card overflow-hidden">
              {isLoadingUsers ? (
                <div className="p-10 text-center">
                  <div className="w-8 h-8 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin mx-auto mb-3" />
                  <p className="text-sm text-gray-500">Scanning users...</p>
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="p-10 text-center">
                  <RiUserLine className="text-4xl text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">{userSearch ? 'No users match your search.' : 'No users found.'}</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b border-rail-border/40">
                        <th className="px-6 py-3 font-medium">ID</th>
                        <th className="px-6 py-3 font-medium">Name</th>
                        <th className="px-6 py-3 font-medium">Email</th>
                        <th className="px-6 py-3 font-medium">Phone</th>
                        <th className="px-6 py-3 font-medium">Joined</th>
                        <th className="px-6 py-3 font-medium text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.map((u, i) => (
                        <motion.tr
                          key={u.id}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.02 }}
                          className="border-b border-rail-border/15 hover:bg-white/3 transition-colors"
                        >
                          <td className="px-6 py-4 text-gray-600 font-mono text-xs">#{u.id}</td>
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-primary-500/15 flex items-center justify-center text-primary-400 text-xs font-bold flex-shrink-0">
                                {u.firstName?.[0]}
                              </div>
                              <span className="text-white">{u.firstName} {u.lastName}</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-gray-400 text-xs">{u.email}</td>
                          <td className="px-6 py-4 text-gray-500 text-xs font-mono">{u.phoneNumber}</td>
                          <td className="px-6 py-4 text-gray-600 text-xs">
                            {u.createdAt ? new Date(u.createdAt).toLocaleDateString('en-IN') : '—'}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => setEditUser(u)}
                                className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
                                title="Edit user"
                              >
                                <RiEditLine />
                              </button>
                              {u.email !== 'admin@gmail.com' && (
                                <button
                                  onClick={() => setDeleteUser(u)}
                                  className="w-8 h-8 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all"
                                  title="Delete user"
                                >
                                  <RiDeleteBinLine />
                                </button>
                              )}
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

        {/* ── RESERVATIONS ── */}
        {tab === 'reservations' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-white">
                All Reservations <span className="text-gray-600 font-normal text-sm ml-2">{reservations.length} total</span>
              </h2>
              <button onClick={loadReservations} disabled={isLoadingRes} className="btn-secondary py-2 text-xs gap-1">
                <RiRefreshLine className={isLoadingRes ? 'animate-spin' : ''} /> Refresh
              </button>
            </div>

            <div className="glass-card overflow-hidden">
              {isLoadingRes ? (
                <div className="p-10 text-center"><div className="w-7 h-7 border-2 border-primary-500/20 border-t-primary-500 rounded-full animate-spin mx-auto" /></div>
              ) : reservations.length === 0 ? (
                <div className="p-10 text-center">
                  <RiTicketLine className="text-4xl text-gray-600 mx-auto mb-3" />
                  <p className="text-sm text-gray-500">No reservations found. TrainReservation service may not be running.</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-xs text-gray-500 border-b border-rail-border/40">
                        <th className="px-5 py-3 font-medium">PNR</th>
                        <th className="px-5 py-3 font-medium">Passenger</th>
                        <th className="px-5 py-3 font-medium">User</th>
                        <th className="px-5 py-3 font-medium">Train</th>
                        <th className="px-5 py-3 font-medium">Route</th>
                        <th className="px-5 py-3 font-medium">Date</th>
                        <th className="px-5 py-3 font-medium">Amount</th>
                        <th className="px-5 py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reservations.map((r, i) => (
                        <motion.tr
                          key={r.pnr}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: i * 0.02 }}
                          className="border-b border-rail-border/15 hover:bg-white/2 transition-colors"
                        >
                          <td className="px-5 py-3 font-mono text-primary-400 text-xs">{r.pnr}</td>
                          <td className="px-5 py-3 text-white text-xs">{r.name}</td>
                          <td className="px-5 py-3 text-gray-500 text-xs truncate max-w-[150px]">{r.userEmail}</td>
                          <td className="px-5 py-3 text-gray-400 text-xs">{r.trainName || r.trainId}</td>
                          <td className="px-5 py-3 text-gray-500 text-xs">{r.origin} → {r.destination}</td>
                          <td className="px-5 py-3 text-gray-500 text-xs">
                            {r.journeyDate ? new Date(r.journeyDate).toLocaleDateString('en-IN') : '—'}
                          </td>
                          <td className="px-5 py-3 text-emerald-400 font-semibold text-xs">₹{r.totalAmount?.toLocaleString('en-IN')}</td>
                          <td className="px-5 py-3">
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                              r.status === 'PAID' ? 'bg-emerald-500/15 text-emerald-400' :
                              r.status === 'PENDING' ? 'bg-amber-500/15 text-amber-400' :
                              r.status === 'CANCELLED' ? 'bg-gray-500/15 text-gray-400' :
                              'bg-red-500/15 text-red-400'}`}>{r.status}</span>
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
      </div>

      {/* Modals */}
      <AnimatePresence>
        {editUser && (
          <EditUserModal
            user={editUser}
            onClose={() => setEditUser(null)}
            onSuccess={() => { showToast(`User ${editUser.email} updated successfully.`); loadUsers(); }}
          />
        )}
        {deleteUser && (
          <DeleteUserModal
            user={deleteUser}
            onClose={() => setDeleteUser(null)}
            onConfirm={handleDeleteConfirm}
            isLoading={isDeleting}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
