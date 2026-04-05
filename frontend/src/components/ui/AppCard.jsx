import { usePreferences } from '../../context/PreferencesContext';

/**
 * Reusable card container using design tokens.
 * Use for consistent card styling across the app.
 */
const AppCard = ({ children, className = '' }) => {
  const { darkMode } = usePreferences();
  const base = darkMode
    ? 'bg-white/6 backdrop-blur-xl border border-white/10 shadow-soft'
    : 'bg-white border border-slate-200 shadow-softCard';
  return (
    <div
      className={`rounded-2xl p-6 transition-shadow duration-200 hover:shadow-xl ${base} ${className}`.trim()}
    >
      {children}
    </div>
  );
};

export default AppCard;
