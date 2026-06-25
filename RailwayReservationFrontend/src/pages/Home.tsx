import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  RiTrainLine,
  RiMapPinLine,
  RiShieldCheckLine,
  RiTimeLine,
  RiArrowRightLine,
  RiUserLine,
  RiTicketLine,
  RiBankCardLine,
  RiStarFill,
} from 'react-icons/ri';
import { useAuth } from '../context/AuthContext';

const features = [
  {
    icon: RiTrainLine,
    title: 'Smart Train Search',
    description: 'Find trains between any two stations instantly with real-time availability and fare tracking.',
    color: 'from-blue-500 to-blue-600',
    glow: 'group-hover:shadow-blue-500/20',
  },
  {
    icon: RiMapPinLine,
    title: 'Live Train Tracking',
    description: 'Track your train in real-time on an interactive map with live departure & arrival updates.',
    color: 'from-emerald-500 to-emerald-600',
    glow: 'group-hover:shadow-emerald-500/20',
  },
  {
    icon: RiShieldCheckLine,
    title: 'Secure Booking',
    description: 'Military-grade encryption ensures every transaction and personal data stays fully protected.',
    color: 'from-purple-500 to-purple-600',
    glow: 'group-hover:shadow-purple-500/20',
  },
  {
    icon: RiTimeLine,
    title: 'Instant Confirmation',
    description: 'Receive instant booking confirmations via email and SMS, no waiting in queues ever.',
    color: 'from-amber-500 to-amber-600',
    glow: 'group-hover:shadow-amber-500/20',
  },
];

const stats = [
  { value: '500K+', label: 'Happy Travelers', icon: RiUserLine },
  { value: '1200+', label: 'Train Routes', icon: RiTrainLine },
  { value: '2M+', label: 'Tickets Booked', icon: RiTicketLine },
  { value: '99.9%', label: 'Uptime SLA', icon: RiShieldCheckLine },
];

const testimonials = [
  { name: 'Priya Sharma', city: 'Mumbai', text: 'Booked my entire family\'s trip in under 3 minutes. The UI is unbelievably smooth!', rating: 5 },
  { name: 'Arjun Mehta', city: 'Delhi', text: 'Never going back to IRCTC. This app is what railway booking should have always been.', rating: 5 },
  { name: 'Kavya Nair', city: 'Bengaluru', text: 'The live tracking feature saved me from missing my connecting train. Absolute lifesaver!', rating: 5 },
];

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

export default function Home() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center overflow-hidden">
        {/* Background effects */}
        <div className="absolute inset-0 bg-hero-gradient" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/8 rounded-full blur-3xl animate-pulse animation-delay-400" />
        <div className="absolute top-1/2 right-1/3 w-64 h-64 bg-purple-500/6 rounded-full blur-3xl animate-pulse animation-delay-200" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)',
            backgroundSize: '60px 60px',
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Left: Content */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2, duration: 0.6 }}
                className="inline-flex items-center gap-2 badge-blue mb-6"
              >
                <span className="w-1.5 h-1.5 bg-primary-400 rounded-full animate-pulse" />
                Next-Gen Railway Booking Platform
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.8 }}
                className="text-5xl md:text-6xl lg:text-7xl font-bold font-poppins leading-tight mb-6"
              >
                Travel India
                <br />
                <span className="gradient-text">Smarter,</span>
                <br />
                Faster.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.7 }}
                className="text-lg text-gray-400 leading-relaxed mb-10 max-w-lg text-balance"
              >
                Book train tickets across India in seconds. Track your journey in real-time, 
                manage reservations, and travel with complete peace of mind.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                {isAuthenticated ? (
                  <Link to="/trains" className="btn-primary text-base px-8 py-4">
                    Find Trains <RiArrowRightLine />
                  </Link>
                ) : (
                  <>
                    <Link to="/signup" className="btn-primary text-base px-8 py-4">
                      Start Your Journey <RiArrowRightLine />
                    </Link>
                    <Link to="/login" className="btn-secondary text-base px-8 py-4">
                      Sign In
                    </Link>
                  </>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1, duration: 0.8 }}
                className="mt-12 flex items-center gap-6"
              >
                <div className="flex -space-x-2">
                  {['A', 'R', 'K', 'P'].map((l, i) => (
                    <div
                      key={i}
                      className="w-9 h-9 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 border-2 border-rail-dark flex items-center justify-center text-xs font-bold text-white"
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex gap-0.5">
                    {[...Array(5)].map((_, i) => (
                      <RiStarFill key={i} className="text-amber-400 text-sm" />
                    ))}
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Loved by <span className="text-primary-400 font-semibold">500,000+</span> travelers</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Right: Visual Card */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, delay: 0.2, ease: 'easeOut' }}
              className="hidden lg:block"
            >
              <div className="relative">
                {/* Main ticket card */}
                <motion.div
                  animate={{ y: [0, -10, 0] }}
                  transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
                  className="glass-card p-6 w-full max-w-sm mx-auto"
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="badge-blue text-xs">PNR: 4829105738</span>
                    <span className="badge-green text-xs">● CONFIRMED</span>
                  </div>

                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <p className="text-3xl font-bold font-poppins text-white">DEL</p>
                      <p className="text-xs text-gray-500 mt-1">New Delhi</p>
                      <p className="text-xs text-primary-400 font-medium mt-2">05:35 AM</p>
                    </div>
                    <div className="flex-1 mx-4 flex flex-col items-center gap-1">
                      <div className="text-xs text-gray-600">──── 17h 30m ────</div>
                      <RiTrainLine className="text-primary-400 text-xl" />
                      <div className="text-xs text-gray-600">Rajdhani Express</div>
                    </div>
                    <div className="text-right">
                      <p className="text-3xl font-bold font-poppins text-white">MUM</p>
                      <p className="text-xs text-gray-500 mt-1">Mumbai Central</p>
                      <p className="text-xs text-emerald-400 font-medium mt-2">11:05 PM</p>
                    </div>
                  </div>

                  <div className="border-t border-rail-border/50 pt-4 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-gray-500">Passenger</p>
                      <p className="text-sm font-semibold text-white">Arjun Kumar</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Seat</p>
                      <p className="text-sm font-semibold text-primary-400">B4 – 23</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Class</p>
                      <p className="text-sm font-semibold text-white">2A</p>
                    </div>
                  </div>
                </motion.div>

                {/* Floating mini cards */}
                <motion.div
                  animate={{ y: [0, 8, 0] }}
                  transition={{ duration: 4, delay: 1, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -top-8 -right-8 glass-card px-4 py-3 flex items-center gap-2"
                >
                  <RiShieldCheckLine className="text-emerald-400 text-lg" />
                  <span className="text-xs font-medium text-gray-300">Booking Secured</span>
                </motion.div>

                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 4, delay: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute -bottom-6 -left-8 glass-card px-4 py-3 flex items-center gap-2"
                >
                  <RiBankCardLine className="text-primary-400 text-lg" />
                  <span className="text-xs font-medium text-gray-300">Payment Instant</span>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 border-y border-rail-border/30 bg-rail-darker/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-100px' }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8"
          >
            {stats.map((stat) => (
              <motion.div key={stat.label} variants={itemVariants} className="text-center">
                <stat.icon className="text-primary-400 text-2xl mx-auto mb-3" />
                <p className="text-3xl md:text-4xl font-bold font-poppins gradient-text">{stat.value}</p>
                <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-center mb-16"
        >
          <span className="badge-blue mb-4 inline-flex">Why RailYatra</span>
          <h2 className="section-title mb-4">
            Everything you need for a
            <br />
            <span className="gradient-text">perfect journey</span>
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto text-balance text-lg">
            Modern features built for modern travelers who expect nothing but the best.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((f) => (
            <motion.div
              key={f.title}
              variants={itemVariants}
              className="glass-card-hover p-6 group cursor-default"
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                <f.icon className="text-white text-xl" />
              </div>
              <h3 className="text-base font-semibold text-white mb-2">{f.title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{f.description}</p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* How it Works */}
      <section className="py-24 bg-rail-darker/40 border-y border-rail-border/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="text-center mb-16"
          >
            <span className="badge-gold mb-4 inline-flex">3 Simple Steps</span>
            <h2 className="section-title">
              From search to seat — <span className="gradient-text">in seconds</span>
            </h2>
          </motion.div>

          <div className="relative">
            {/* Connection line */}
            <div className="hidden md:block absolute top-1/3 left-1/6 right-1/6 h-px bg-gradient-to-r from-transparent via-rail-border/50 to-transparent" />
            
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="grid md:grid-cols-3 gap-8"
            >
              {[
                { step: '01', icon: RiUserLine, title: 'Create Account', desc: 'Sign up in under a minute with your email. Verified, secure, and ready to go.' },
                { step: '02', icon: RiTrainLine, title: 'Search & Select', desc: 'Pick your route, choose class, compare fares, and lock in the perfect seat.' },
                { step: '03', icon: RiTicketLine, title: 'Book & Travel', desc: 'Pay securely, get your e-ticket instantly, and hop aboard with confidence.' },
              ].map((s) => (
                <motion.div key={s.step} variants={itemVariants} className="text-center relative">
                  <div className="relative inline-flex items-center justify-center w-16 h-16 rounded-2xl glass-card mb-6">
                    <s.icon className="text-primary-400 text-2xl" />
                    <span className="absolute -top-2 -right-2 w-6 h-6 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center">{s.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-2">{s.title}</h3>
                  <p className="text-sm text-gray-500 leading-relaxed max-w-xs mx-auto">{s.desc}</p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="badge-green mb-4 inline-flex">Testimonials</span>
          <h2 className="section-title">Loved by <span className="gradient-text">travelers</span></h2>
        </motion.div>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid md:grid-cols-3 gap-6"
        >
          {testimonials.map((t) => (
            <motion.div key={t.name} variants={itemVariants} className="glass-card-hover p-6">
              <div className="flex gap-0.5 mb-4">
                {[...Array(t.rating)].map((_, i) => (
                  <RiStarFill key={i} className="text-amber-400 text-sm" />
                ))}
              </div>
              <p className="text-gray-300 text-sm leading-relaxed mb-5 italic">"{t.text}"</p>
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-xs font-bold text-white">
                  {t.name[0]}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white">{t.name}</p>
                  <p className="text-xs text-gray-500">{t.city}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA Section */}
      {!isAuthenticated && (
        <section className="py-24 px-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
            className="max-w-3xl mx-auto text-center glass-card p-12"
          >
            <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-glow-blue">
              <RiTrainLine className="text-white text-3xl" />
            </div>
            <h2 className="section-title mb-4">Ready to travel smarter?</h2>
            <p className="text-gray-400 mb-8 text-lg text-balance">
              Join half a million travelers who book, track, and manage their journeys with RailYatra.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/signup" className="btn-primary text-base px-10 py-4">
                Create Free Account <RiArrowRightLine />
              </Link>
              <Link to="/login" className="btn-secondary text-base px-10 py-4">
                Sign In
              </Link>
            </div>
          </motion.div>
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-rail-border/30 py-12 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-xl flex items-center justify-center">
              <RiTrainLine className="text-white" />
            </div>
            <span className="font-bold font-poppins gradient-text">RailYatra</span>
          </div>
          <p className="text-xs text-gray-600">© 2026 RailYatra. All rights reserved. Made with ♥ for Indian Railways.</p>
          <div className="flex gap-4">
            {['Privacy', 'Terms', 'Support'].map((l) => (
              <a key={l} href="#" className="text-xs text-gray-600 hover:text-gray-400 transition-colors">{l}</a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
