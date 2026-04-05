import { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, X, Check, Trash2, Menu, Wifi, WifiOff } from 'lucide-react';
import { ChevronDown, Settings01, LogOut01 } from '@untitledui/icons';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';
import { usePreferences } from '../context/PreferencesContext';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { toast } from 'sonner';

const getRelativeTime = (isoString) => {
  const sec = Math.floor((Date.now() - new Date(isoString)) / 1000);
  if (sec < 60) return 'just now';
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} hr ago`;
  return `${Math.floor(sec / 86400)} day(s) ago`;
};

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/parking': 'Parking',
  '/form-teams': 'Teams',
  '/announcements': 'Announcements',
  '/admin': 'Admin',
};

const getPageTitle = (pathname) => {
  if (ROUTE_TITLES[pathname]) return ROUTE_TITLES[pathname];
  const base = pathname.split('/').filter(Boolean)[0] ?? '';
  return base ? base.charAt(0).toUpperCase() + base.slice(1).replace(/-/g, ' ') : 'Dashboard';
};

const TopBar = ({ onToggleSidebar }) => {
  const { user, logout } = useUser();
  const navigate = useNavigate();
  const location = useLocation();
  const { notifications, markAsRead, clearAll, removeNotification } = useNotification();
  const unreadCount = notifications.filter((n) => !n.read).length;
  const { darkMode } = usePreferences();
  const pageTitle = getPageTitle(location.pathname);

  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Network status — shows green/red dot + toast on change
  const handleNetworkChange = useCallback((online) => {
    if (online) {
      toast.success('Back online', { duration: 3000 });
    } else {
      toast.error('You are offline — showing cached data', { duration: 5000 });
    }
  }, []);
  const { isOnline } = useNetworkStatus(handleNetworkChange);

  useEffect(() => {
    if (!dropdownOpen && !notificationsOpen) return;
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen, notificationsOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const avatarLetter = (user?.name ?? 'U').trim().charAt(0).toUpperCase();

  return (
    <header className="relative h-16 flex items-center justify-between px-4 sm:px-6 bg-bg border-b border-borderSoft flex-shrink-0">
      <div className="absolute inset-0 bg-gradient-to-b from-white/[0.03] to-transparent pointer-events-none rounded-b" />
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent/60 pointer-events-none" aria-hidden />

      {/* Mobile: brand logo | Desktop: sidebar toggle */}
      <div className="flex items-center">
        {/* Hamburger — desktop only */}
        <button
          type="button"
          onClick={onToggleSidebar}
          className="hidden lg:flex items-center justify-center w-10 h-10 rounded-lg text-slate-300 hover:text-white hover:bg-white/5 transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg"
          aria-label="Toggle sidebar"
        >
          <Menu className="w-6 h-6" />
        </button>

        {/* Brand — mobile/tablet only (bottom nav replaces hamburger) */}
        <div className="flex lg:hidden items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <span className="text-bg font-bold text-xs font-display">C</span>
          </div>
          <span className="text-sm font-bold text-white font-display tracking-tight">CampusLink</span>
        </div>
      </div>

      {/* Page title — desktop only (mobile has brand on left) */}
      <h1 className="hidden lg:block absolute left-1/2 -translate-x-1/2 text-base sm:text-xl font-semibold tracking-tight text-white pointer-events-none font-display">
        {pageTitle}
      </h1>

      {/* Right controls — ref wraps the whole group so click-outside works correctly */}
      <div className="relative flex items-center gap-2" ref={dropdownRef}>

        {/* User role badge */}
        {user?.role && (
          <div
            className="hidden sm:flex items-center px-2.5 py-1 rounded-full border text-xs font-semibold"
            style={
              user.role === 'admin'
                ? { backgroundColor: 'rgba(245,158,11,0.12)', borderColor: 'rgba(245,158,11,0.35)', color: '#fbbf24' }
                : user.role === 'teaching-staff'
                ? { backgroundColor: 'rgba(59,130,246,0.12)', borderColor: 'rgba(59,130,246,0.35)', color: '#60a5fa' }
                : user.role === 'staff'
                ? { backgroundColor: 'rgba(168,85,247,0.12)', borderColor: 'rgba(168,85,247,0.35)', color: '#c084fc' }
                : { backgroundColor: 'rgba(34,197,94,0.10)', borderColor: 'rgba(34,197,94,0.30)', color: '#4ade80' }
            }
          >
            {user.role === 'admin' ? 'Admin'
              : user.role === 'teaching-staff' ? 'Teaching Staff'
              : user.role === 'staff' ? 'Staff'
              : 'Student'}
          </div>
        )}

        {/* Online/Offline indicator */}
        <div
          className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium"
          style={{
            backgroundColor: isOnline ? 'rgba(34,197,94,0.1)' : 'rgba(239,68,68,0.1)',
            borderColor: isOnline ? 'rgba(34,197,94,0.3)' : 'rgba(239,68,68,0.3)',
            color: isOnline ? '#4ade80' : '#f87171',
          }}
          title={isOnline ? 'Connected' : 'Offline'}
        >
          {isOnline ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          {isOnline ? 'Online' : 'Offline'}
        </div>

        {/* Mobile: dot only (sm → lg range; hidden below sm, shown sm–lg) */}
        <div
          className="sm:flex lg:hidden w-2.5 h-2.5 rounded-full hidden"
          style={{ backgroundColor: isOnline ? '#4ade80' : '#f87171' }}
          title={isOnline ? 'Online' : 'Offline'}
        />

        {/* Notification bell */}
        <button
          type="button"
          onClick={() => {
            setNotificationsOpen((prev) => !prev);
            setDropdownOpen(false);
          }}
          className="relative flex items-center justify-center w-10 h-10 rounded-full bg-white/5 hover:bg-white/10 text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg"
          aria-label="Notifications"
        >
          <Bell className="w-5 h-5" />
          {unreadCount > 0 && (
            <span
              className="absolute -top-0.5 -right-0.5 min-w-[1.25rem] h-5 px-1 flex items-center justify-center bg-red-500 text-white text-xs font-semibold rounded-full"
              aria-label={`${unreadCount} unread`}
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        {/* Notification panel — fixed: top-full added, right-0 kept, max-w for small screens */}
        <AnimatePresence>
          {notificationsOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="absolute right-0 top-full mt-2 w-[min(20rem,calc(100vw-1rem))] rounded-xl2 bg-bg border border-borderSoft shadow-soft p-4 z-50"
              role="dialog"
              aria-label="Notifications"
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-base font-semibold text-slate-100">Notifications</h3>
                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="text-slate-400 hover:text-white text-xs font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Clear all
                  </button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto space-y-2 pr-0.5">
                {notifications.length === 0 ? (
                  <p className="text-slate-400 text-sm py-4 text-center">No notifications yet.</p>
                ) : (
                  [...notifications].reverse().map((n) => (
                    <div
                      key={n.id}
                      className={`flex gap-2 items-start p-3 rounded-xl transition-colors ${
                        n.read ? 'bg-white/5' : 'bg-white/[0.07]'
                      }`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-slate-300 font-medium truncate">{n.title}</p>
                        <p className="text-slate-400 text-xs truncate mt-0.5">{n.message}</p>
                        <p className="text-slate-500 text-xs mt-1">{getRelativeTime(n.timestamp)}</p>
                        {!n.read && (
                          <button
                            type="button"
                            onClick={() => markAsRead(n.id)}
                            className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:opacity-80 transition-colors"
                          >
                            <Check className="w-3.5 h-3.5" />
                            Mark as read
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => removeNotification(n.id)}
                        className="flex-shrink-0 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                        aria-label={`Dismiss ${n.title}`}
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Profile button — desktop only (mobile uses BottomNav More sheet) */}
        <button
          type="button"
          onClick={() => {
            setDropdownOpen((prev) => !prev);
            setNotificationsOpen(false);
          }}
          className="hidden lg:flex items-center gap-2 sm:gap-3 rounded-lg py-2 pl-2 pr-2 sm:pr-3 bg-transparent hover:bg-white/5 text-slate-200 transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg"
          aria-label="Profile menu"
          aria-expanded={dropdownOpen}
          aria-haspopup="true"
        >
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-700 flex items-center justify-center text-sm font-semibold text-white flex-shrink-0">
            {avatarLetter}
          </div>
          <div className="hidden md:block text-left min-w-0">
            <p className="text-sm font-medium text-slate-100 truncate max-w-[120px]" title={user?.name}>
              {user?.name ?? 'User'}
            </p>
            <p className="text-xs text-slate-400 truncate max-w-[120px]" title={user?.email}>
              {user?.email ?? ''}
            </p>
          </div>
          <ChevronDown className="w-4 h-4 text-slate-400 flex-shrink-0" aria-hidden />
        </button>

        {/* Profile dropdown */}
        <AnimatePresence>
          {dropdownOpen && (
            <motion.div
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="absolute right-0 top-full mt-2 w-64 sm:w-72 rounded-xl2 bg-bg border border-borderSoft shadow-soft z-50 overflow-hidden"
              role="menu"
            >
              <div className="p-4 border-b border-borderSoft">
                <p className="text-sm font-semibold text-slate-100 truncate" title={user?.name}>
                  {user?.name ?? 'User'}
                </p>
                <p className="text-xs text-slate-400 truncate mt-0.5" title={user?.email}>
                  {user?.email ?? ''}
                </p>
              </div>
              <div className="py-2">
                <Link
                  to="/settings"
                  onClick={() => setDropdownOpen(false)}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-slate-200 hover:bg-white/10 transition-colors"
                  role="menuitem"
                >
                  <Settings01 className="w-5 h-5 text-slate-400 flex-shrink-0" aria-hidden />
                  Settings
                </Link>
                <button
                  type="button"
                  onClick={() => { setDropdownOpen(false); handleLogout(); }}
                  className="flex items-center gap-3 w-full px-4 py-2.5 text-sm text-red-400 hover:bg-white/10 transition-colors"
                  role="menuitem"
                >
                  <LogOut01 className="w-5 h-5 flex-shrink-0" aria-hidden />
                  Log out
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
};

export default TopBar;
