import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { RiTrainLine, RiArrowRightLine, RiCodeLine, RiTimeLine } from 'react-icons/ri';

interface ComingSoonPageProps {
  icon: React.ElementType;
  title: string;
  description: string;
  color: string;
  features: string[];
}

function ComingSoonPage({ icon: Icon, title, description, color, features }: ComingSoonPageProps) {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 relative overflow-hidden pt-20">
      {/* Background */}
      <div className="absolute inset-0 bg-hero-gradient" />
      <div className={`absolute top-1/3 left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full blur-3xl opacity-10 ${color}`} />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
        className="relative z-10 text-center max-w-2xl"
      >
        {/* Icon */}
        <motion.div
          animate={{ y: [0, -12, 0] }}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="inline-flex items-center justify-center w-24 h-24 rounded-3xl glass-card mb-8"
        >
          <Icon className="text-5xl text-primary-400" />
        </motion.div>

        {/* Badge */}
        <div className="coming-soon-badge mx-auto mb-6 inline-flex items-center gap-2">
          <RiTimeLine className="animate-pulse" />
          Coming Soon
        </div>

        <h1 className="text-4xl md:text-5xl font-bold font-poppins text-white mb-4">{title}</h1>
        <p className="text-gray-400 text-lg mb-10 text-balance">{description}</p>

        {/* Feature Preview */}
        <div className="glass-card p-6 mb-10 text-left">
          <div className="flex items-center gap-2 mb-4">
            <RiCodeLine className="text-primary-400" />
            <span className="text-sm font-semibold text-gray-300">What's coming</span>
          </div>
          <ul className="space-y-2.5">
            {features.map((f) => (
              <li key={f} className="flex items-center gap-2.5 text-sm text-gray-400">
                <span className="w-5 h-5 rounded-full bg-primary-500/20 flex items-center justify-center flex-shrink-0">
                  <span className="w-1.5 h-1.5 bg-primary-400 rounded-full" />
                </span>
                {f}
              </li>
            ))}
          </ul>
        </div>

        <Link to="/" className="btn-primary text-base px-8 py-3.5">
          Back to Home <RiArrowRightLine />
        </Link>
      </motion.div>
    </div>
  );
}

export function TrainDetailsPage() {
  return (
    <ComingSoonPage
      icon={RiTrainLine}
      title="Train Details"
      description="Explore comprehensive schedules, live running status, seat availability, and complete route info for all Indian Railways trains."
      color="bg-blue-500"
      features={[
        'Search trains between any two stations',
        'Real-time seat availability by class',
        'Live running status and delay tracking',
        'Platform and coach position details',
        'Complete route chart with intermediate stops',
      ]}
    />
  );
}

export function TrainReservationPage() {
  return (
    <ComingSoonPage
      icon={RiTrainLine}
      title="Train Reservation"
      description="Book your seats with ease — choose your travel class, pick berth preferences, and manage all your bookings in one place."
      color="bg-emerald-500"
      features={[
        'Multi-passenger booking support',
        'Seat/berth selection interface',
        'Booking history and e-tickets',
        'PNR status and real-time updates',
        'Cancellation and refund management',
      ]}
    />
  );
}

export function PaymentGatewayPage() {
  return (
    <ComingSoonPage
      icon={RiTrainLine}
      title="Payment Gateway"
      description="Secure, fast, and flexible payment options to complete your booking — supporting UPI, cards, net banking, and wallets."
      color="bg-purple-500"
      features={[
        'UPI and QR code payments',
        'Credit & debit card support',
        'Net banking integration',
        'Wallet top-up and balance',
        'Payment history and invoices',
      ]}
    />
  );
}
