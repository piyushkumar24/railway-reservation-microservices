import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  RiTrainLine,
  RiMenuLine,
  RiCloseLine,
  RiUserLine,
  RiLogoutBoxLine,
  RiSettingsLine,
  RiSearchLine,
  RiNotification3Line,
  RiShieldUserLine,
} from 'react-icons/ri';
import { useAuth } from '../../context/AuthContext';

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'Train Details', path: '/trains' },
  { label: 'Reservations', path: '/reservations' },
  { label: 'Payment', path: '/payment' },
];

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsUserMenuOpen(false);
  }, [location]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path: string) => location.pathname === path;

  return (
    <>
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-rail-darker/90 backdrop-blur-xl border-b border-rail-border/40 shadow-lg shadow-black/20'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 group">
              <div className="relative">
                <div className="w-9 h-9 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center shadow-glow-blue group-hover:shadow-lg transition-all duration-300">
                  <RiTrainLine className="text-white text-lg" />
                </div>
                <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-rail-gold rounded-full border-2 border-rail-darker animate-pulse" />
              </div>
              <div>
                <span className="text-lg font-bold font-poppins gradient-text">RailYatra</span>
                <div className="text-[10px] text-gray-500 font-medium -mt-1 tracking-wide">RAILWAY RESERVATION</div>
              </div>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  className={isActive(link.path) ? 'nav-link-active' : 'nav-link'}
                >
                  {link.label}
                </Link>
              ))}
              {isAdmin && (
                <Link
                  to="/admin"
                  className={`flex items-center gap-1.5 text-sm font-medium px-2 py-1 rounded-lg transition-colors ${
                    isActive('/admin')
                      ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20'
                      : 'text-amber-500/70 hover:text-amber-400 hover:bg-amber-500/10'
                  }`}
                >
                  <RiShieldUserLine className="text-base" /> Admin
                </Link>
              )}
            </nav>

            {/* Desktop Right Side */}
            <div className="hidden md:flex items-center gap-3">
              <button className="w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200">
                <RiSearchLine className="text-lg" />
              </button>

              {isAuthenticated ? (
                <>
                  <button className="relative w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-white hover:bg-white/5 transition-all duration-200">
                    <RiNotification3Line className="text-lg" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-rail-accent rounded-full" />
                  </button>

                  {/* User Menu */}
                  <div className="relative">
                    <button
                      onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all duration-200 border ${
                        isAdmin ? 'border-amber-500/30' : 'border-rail-border/40'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold text-white bg-gradient-to-br ${
                        isAdmin ? 'from-amber-500 to-amber-700' : 'from-primary-500 to-primary-700'
                      }`}>
                        {user?.firstName?.[0]?.toUpperCase() ?? 'U'}
                      </div>
                      <span className="text-sm font-medium text-gray-300">{user?.firstName}</span>
                      {isAdmin && <RiShieldUserLine className="text-amber-400 text-xs" />}
                    </button>

                    <AnimatePresence>
                      {isUserMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.95, y: -10 }}
                          animate={{ opacity: 1, scale: 1, y: 0 }}
                          exit={{ opacity: 0, scale: 0.95, y: -10 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 top-full mt-2 w-56 glass-card p-1 z-50"
                        >
                          <div className="px-3 py-2.5 border-b border-rail-border/50 mb-1">
                            <p className="text-sm font-semibold text-white">{user?.firstName} {user?.lastName}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                            {isAdmin && (
                              <span className="inline-flex items-center gap-1 text-[10px] text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded-full mt-1">
                                <RiShieldUserLine /> Administrator
                              </span>
                            )}
                          </div>
                          <Link
                            to="/profile"
                            className="flex items-center gap-2.5 px-3 py-2 text-sm text-gray-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                          >
                            <RiSettingsLine className="text-base text-primary-400" />
                            Profile & Settings
                          </Link>
                          {isAdmin && (
                            <Link
                              to="/admin"
                              className="flex items-center gap-2.5 px-3 py-2 text-sm text-amber-300 hover:text-amber-200 hover:bg-amber-500/10 rounded-lg transition-colors"
                            >
                              <RiShieldUserLine className="text-base text-amber-400" />
                              Admin Dashboard
                            </Link>
                          )}
                          <button
                            onClick={handleLogout}
                            className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/5 rounded-lg transition-colors"
                          >
                            <RiLogoutBoxLine className="text-base" />
                            Logout
                          </button>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-2">
                  <Link to="/login" className="btn-secondary py-2 px-4 text-sm">
                    Login
                  </Link>
                  <Link to="/signup" className="btn-primary py-2 px-4 text-sm">
                    Get Started
                  </Link>
                </div>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl text-gray-400 hover:text-white hover:bg-white/5"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <RiCloseLine className="text-xl" /> : <RiMenuLine className="text-xl" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: 'easeInOut' }}
              className="md:hidden overflow-hidden bg-rail-darker/95 backdrop-blur-xl border-b border-rail-border/50"
            >
              <div className="px-4 py-4 space-y-1">
                {navLinks.map((link) => (
                  <Link
                    key={link.path}
                    to={link.path}
                    className={`block px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive(link.path)
                        ? 'bg-primary-500/15 text-primary-400'
                        : 'text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-amber-400 bg-amber-500/10"
                  >
                    <RiShieldUserLine /> Admin Dashboard
                  </Link>
                )}
                <div className="pt-3 border-t border-rail-border/50 space-y-2">
                  {isAuthenticated ? (
                    <>
                      <Link to="/profile" className="flex items-center gap-2 px-3 py-2.5 text-sm text-gray-300 hover:text-white rounded-xl hover:bg-white/5">
                        <RiUserLine /> Profile & Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-red-400 rounded-xl hover:bg-red-500/5"
                      >
                        <RiLogoutBoxLine /> Logout
                      </button>
                    </>
                  ) : (
                    <>
                      <Link to="/login" className="btn-secondary w-full">Login</Link>
                      <Link to="/signup" className="btn-primary w-full">Get Started</Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
      {/* Backdrop for user menu */}
      {isUserMenuOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsUserMenuOpen(false)} />
      )}
    </>
  );
}
