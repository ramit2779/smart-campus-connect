import Sidebar from './Sidebar';
import TopBar from './TopBar';
import { usePreferences } from '../context/PreferencesContext';

/**
 * Layout wrapper for all dashboard pages.
 * Root: full viewport flex row. Main: flex-col (topbar + centered scrollable content).
 */
const DashboardLayout = ({ children }) => {
  const { darkMode } = usePreferences();
  return (
    <div
      className={`h-screen w-full flex overflow-hidden transition-colors duration-200 ${
        darkMode ? 'bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900 text-gray-100' : 'bg-white text-gray-900'
      }`}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 min-h-0">
        <TopBar />
        <div className="flex-1 overflow-y-auto flex justify-center min-h-0 relative">
          {darkMode && (
            <div
              className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-accent/10 blur-3xl pointer-events-none"
              aria-hidden
            />
          )}
          <div className="relative w-full max-w-6xl p-8 md:p-10 flex flex-col gap-6">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
