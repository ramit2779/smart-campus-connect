import { motion } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { Navigate } from 'react-router-dom';

const Events = () => {
  const { user } = useUser();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Only students and teaching staff can access Events
  const canAccess = user.role === 'student' || user.role === 'teaching-staff';

  const sectionTransition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

  return (
    <>
      <motion.div
        className="mb-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={sectionTransition}
      >
        <h2 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">Campus Events</h2>
        <p className="text-gray-400">
          Browse upcoming events and activities on campus
        </p>
      </motion.div>

      {!canAccess ? (
        <motion.div
          className="bg-[#111827] text-gray-100 rounded-2xl p-8 shadow-xl text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          <h3 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">
            Access Restricted
          </h3>
          <p className="text-gray-400 text-sm">
            This module is available for students and teaching staff only.
          </p>
        </motion.div>
      ) : (
        <motion.div
          className="bg-[#111827] text-gray-100 rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 text-center"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">Coming Soon</h3>
          <p className="text-gray-400">
            Upcoming campus events, workshops, and activities will be listed
            here.
          </p>
        </motion.div>
      )}
    </>
  );
};

export default Events;
