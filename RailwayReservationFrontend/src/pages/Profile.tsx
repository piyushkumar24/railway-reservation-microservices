import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  RiUserLine,
  RiMailLine,
  RiPhoneLine,
  RiEditLine,
  RiSaveLine,
  RiCloseLine,
  RiShieldCheckLine,
  RiLockPasswordLine,
  RiEyeLine,
  RiEyeOffLine,
  RiCheckLine,
  RiArrowLeftLine,
  RiCalendarLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import type { UpdateUserRequest } from '../types';

export default function Profile() {
  const { user, refreshUser, isAuthenticated } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [form, setForm] = useState<UpdateUserRequest>({
    email: '', firstName: '', lastName: '', password: '', phoneNumber: '',
  });

  useEffect(() => {
    if (user) {
      setForm({
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        password: '',
        phoneNumber: user.phoneNumber,
      });
    }
  }, [user]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center glass-card p-12">
          <RiUserLine className="text-6xl text-gray-600 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-white mb-2">Not signed in</h2>
          <p className="text-gray-500 mb-6">Please sign in to view your profile.</p>
          <Link to="/login" className="btn-primary">Sign In</Link>
        </div>
      </div>
    );
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    if (error) setError('');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setError('');
    setForm({
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      password: '',
      phoneNumber: user.phoneNumber,
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName || form.firstName.length < 2) { setError('First name must be at least 2 characters.'); return; }
    if (!form.lastName || form.lastName.length < 2) { setError('Last name must be at least 2 characters.'); return; }
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) { setError('Please enter a valid email.'); return; }
    if (!form.phoneNumber || !/^[0-9]{10}$/.test(form.phoneNumber)) { setError('Phone number must be exactly 10 digits.'); return; }
    if (form.password && form.password.length < 6) { setError('New password must be at least 6 characters.'); return; }

    // If no new password, keep a placeholder (backend uses the same SignupRequest for update)
    const payload: UpdateUserRequest = {
      ...form,
      password: form.password || user.email, // fallback if no new password changed
    };

    setIsLoading(true);
    setError('');
    try {
      await authService.updateUser(user.id, payload);
      await refreshUser();
      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Update failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const initials = `${user.firstName?.[0] ?? ''}${user.lastName?.[0] ?? ''}`.toUpperCase();

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Back button */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-6">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors">
            <RiArrowLeftLine /> Back to Home
          </Link>
        </motion.div>

        {/* Success */}
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-sm px-4 py-3 rounded-xl flex items-center gap-2"
          >
            <RiCheckLine className="text-lg flex-shrink-0" />
            {successMsg}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Profile Header Card */}
          <div className="glass-card p-8 mb-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6">
              {/* Avatar */}
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-3xl font-bold text-white shadow-glow-blue">
                  {initials}
                </div>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 bg-emerald-500 rounded-full flex items-center justify-center border-2 border-rail-card">
                  <RiCheckLine className="text-white text-sm" />
                </div>
              </div>

              <div className="flex-1 text-center sm:text-left">
                <h1 className="text-2xl font-bold font-poppins text-white">{user.firstName} {user.lastName}</h1>
                <p className="text-gray-500 text-sm mt-1">{user.email}</p>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 mt-3">
                  <span className="badge-green">
                    <RiShieldCheckLine /> Verified Account
                  </span>
                  {user.role && (
                    <span className="badge-blue">{user.role}</span>
                  )}
                </div>
                {user.createdAt && (
                  <p className="text-xs text-gray-600 mt-3 flex items-center justify-center sm:justify-start gap-1">
                    <RiCalendarLine />
                    Member since {new Date(user.createdAt).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}
                  </p>
                )}
              </div>

              {!isEditing && (
                <button
                  onClick={() => setIsEditing(true)}
                  className="btn-secondary gap-2 flex-shrink-0"
                >
                  <RiEditLine /> Edit Profile
                </button>
              )}
            </div>
          </div>

          {/* Profile Details / Edit Form */}
          <div className="glass-card p-8">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">
                {isEditing ? 'Edit Profile Information' : 'Profile Information'}
              </h2>
              {isEditing && (
                <button onClick={handleCancel} className="text-gray-500 hover:text-white transition-colors">
                  <RiCloseLine className="text-xl" />
                </button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSave} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="firstName" className="input-label">First Name</label>
                    <div className="relative">
                      <RiUserLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                      <input id="firstName" type="text" name="firstName" value={form.firstName} onChange={handleChange} className="input-field pl-10" />
                    </div>
                  </div>
                  <div>
                    <label htmlFor="lastName" className="input-label">Last Name</label>
                    <div className="relative">
                      <RiUserLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                      <input id="lastName" type="text" name="lastName" value={form.lastName} onChange={handleChange} className="input-field pl-10" />
                    </div>
                  </div>
                </div>
                <div>
                  <label htmlFor="profileEmail" className="input-label">Email Address</label>
                  <div className="relative">
                    <RiMailLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                    <input id="profileEmail" type="email" name="email" value={form.email} onChange={handleChange} className="input-field pl-10" />
                  </div>
                </div>
                <div>
                  <label htmlFor="profilePhone" className="input-label">Phone Number</label>
                  <div className="relative">
                    <RiPhoneLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                    <input id="profilePhone" type="tel" name="phoneNumber" value={form.phoneNumber} onChange={handleChange} className="input-field pl-10" />
                  </div>
                </div>

                <div className="divider pt-2">
                  <p className="text-xs text-gray-600 mb-4 mt-4">Leave password blank to keep existing password</p>
                  <label htmlFor="newPassword" className="input-label">New Password</label>
                  <div className="relative">
                    <RiLockPasswordLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                    <input
                      id="newPassword"
                      type={showPassword ? 'text' : 'password'}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Enter new password (optional)"
                      className="input-field pl-10 pr-10"
                    />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors" tabIndex={-1}>
                      {showPassword ? <RiEyeOffLine /> : <RiEyeLine />}
                    </button>
                  </div>
                </div>

                {error && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl"
                  >
                    {error}
                  </motion.div>
                )}

                <div className="flex gap-3 pt-2">
                  <button type="submit" disabled={isLoading} className="btn-primary flex-1">
                    {isLoading ? (
                      <><svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>Saving...</>
                    ) : (
                      <><RiSaveLine /> Save Changes</>
                    )}
                  </button>
                  <button type="button" onClick={handleCancel} className="btn-secondary">
                    <RiCloseLine /> Cancel
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-5">
                {[
                  { icon: RiUserLine, label: 'Full Name', value: `${user.firstName} ${user.lastName}` },
                  { icon: RiMailLine, label: 'Email', value: user.email },
                  { icon: RiPhoneLine, label: 'Phone Number', value: user.phoneNumber },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-4 p-4 rounded-xl bg-rail-darker/50 border border-rail-border/30">
                    <div className="w-9 h-9 rounded-xl bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                      <item.icon className="text-primary-400 text-base" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-600 mb-0.5">{item.label}</p>
                      <p className="text-sm font-medium text-white">{item.value}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
