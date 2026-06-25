import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  RiTrainLine,
  RiMailLine,
  RiLockPasswordLine,
  RiEyeLine,
  RiEyeOffLine,
  RiUserLine,
  RiPhoneLine,
  RiArrowRightLine,
  RiShieldCheckLine,
  RiCheckLine,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import type { SignupRequest } from '../types';

type FormErrors = Partial<SignupRequest & { general: string }>;

function validate(form: SignupRequest): FormErrors {
  const errs: FormErrors = {};
  if (!form.email) errs.email = 'Email is required';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Please enter a valid email';
  if (!form.firstName || form.firstName.length < 2) errs.firstName = 'First name must be at least 2 characters';
  if (!form.lastName || form.lastName.length < 2) errs.lastName = 'Last name must be at least 2 characters';
  if (!form.password || form.password.length < 6) errs.password = 'Password must be at least 6 characters';
  if (!form.phoneNumber || !/^[0-9]{10}$/.test(form.phoneNumber)) errs.phoneNumber = 'Phone number must be exactly 10 digits';
  return errs;
}

export default function Signup() {
  const [form, setForm] = useState<SignupRequest>({
    email: '', firstName: '', lastName: '', password: '', phoneNumber: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<FormErrors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }
    setIsLoading(true);
    setErrors({});
    try {
      const response = await authService.signup(form);
      if (response.token) {
        setSuccessMessage('Account created! Signing you in...');
        await login(response.token);
        setTimeout(() => navigate('/'), 1000);
      } else {
        setSuccessMessage('Account created successfully! Please check your email for verification, then sign in.');
        setTimeout(() => navigate('/login'), 3000);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Signup failed. Please try again.';
      setErrors({ general: message });
    } finally {
      setIsLoading(false);
    }
  };

  const fields: { name: keyof SignupRequest; label: string; type: string; placeholder: string; icon: React.ElementType }[] = [
    { name: 'firstName', label: 'First Name', type: 'text', placeholder: 'John', icon: RiUserLine },
    { name: 'lastName', label: 'Last Name', type: 'text', placeholder: 'Doe', icon: RiUserLine },
    { name: 'email', label: 'Email Address', type: 'email', placeholder: 'you@example.com', icon: RiMailLine },
    { name: 'phoneNumber', label: 'Phone Number', type: 'tel', placeholder: '9876543210', icon: RiPhoneLine },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-primary-500/8 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-emerald-500/6 rounded-full blur-3xl" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 w-full max-w-lg"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl shadow-glow-blue mb-4">
            <RiTrainLine className="text-white text-2xl" />
          </Link>
          <h1 className="text-3xl font-bold font-poppins text-white mb-1">Create your account</h1>
          <p className="text-gray-500 text-sm">Join RailYatra and book smarter</p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          {successMessage ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="w-16 h-16 bg-emerald-500/15 border border-emerald-500/30 rounded-full flex items-center justify-center mx-auto mb-4">
                <RiCheckLine className="text-emerald-400 text-3xl" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">You're all set!</h3>
              <p className="text-gray-400 text-sm">{successMessage}</p>
            </motion.div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Name fields */}
              <div className="grid grid-cols-2 gap-4">
                {fields.slice(0, 2).map((field) => (
                  <div key={field.name}>
                    <label htmlFor={field.name} className="input-label">{field.label}</label>
                    <div className="relative">
                      <field.icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                      <input
                        id={field.name}
                        type={field.type}
                        name={field.name}
                        value={form[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        className={`input-field pl-10 ${errors[field.name] ? 'border-red-500/50 focus:ring-red-500/30' : ''}`}
                      />
                    </div>
                    {errors[field.name] && (
                      <p className="text-red-400 text-xs mt-1">{errors[field.name]}</p>
                    )}
                  </div>
                ))}
              </div>

              {/* Other fields */}
              {fields.slice(2).map((field) => (
                <div key={field.name}>
                  <label htmlFor={field.name} className="input-label">{field.label}</label>
                  <div className="relative">
                    <field.icon className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                    <input
                      id={field.name}
                      type={field.type}
                      name={field.name}
                      value={form[field.name]}
                      onChange={handleChange}
                      placeholder={field.placeholder}
                      className={`input-field pl-10 ${errors[field.name] ? 'border-red-500/50 focus:ring-red-500/30' : ''}`}
                    />
                  </div>
                  {errors[field.name] && (
                    <p className="text-red-400 text-xs mt-1">{errors[field.name]}</p>
                  )}
                </div>
              ))}

              {/* Password */}
              <div>
                <label htmlFor="password" className="input-label">Password</label>
                <div className="relative">
                  <RiLockPasswordLine className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 text-base pointer-events-none" />
                  <input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    className={`input-field pl-10 pr-10 ${errors.password ? 'border-red-500/50 focus:ring-red-500/30' : ''}`}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                    tabIndex={-1}
                  >
                    {showPassword ? <RiEyeOffLine /> : <RiEyeLine />}
                  </button>
                </div>
                {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password}</p>}
              </div>

              {/* General Error */}
              {errors.general && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="bg-red-500/10 border border-red-500/30 text-red-400 text-sm px-4 py-3 rounded-xl"
                >
                  {errors.general}
                </motion.div>
              )}

              <button type="submit" disabled={isLoading} className="btn-primary w-full py-3.5 text-base">
                {isLoading ? (
                  <>
                    <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    Creating Account...
                  </>
                ) : (
                  <>Create Account <RiArrowRightLine /></>
                )}
              </button>

              <div className="flex items-center gap-2 justify-center text-xs text-gray-600">
                <RiShieldCheckLine className="text-emerald-500" />
                Your data is encrypted and secure
              </div>
            </form>
          )}
        </div>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-400 hover:text-primary-300 font-medium transition-colors">
            Sign in
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
