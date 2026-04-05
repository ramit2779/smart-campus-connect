import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  ParkingCircle,
  Map,
  Users,
  MoreHorizontal,
  Bell,
  MessageSquare,
  BarChart2,
  HelpCircle,
  Settings,
  LogOut,
  X,
  ChevronRight,
  Shield,
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';

// ── Primary tabs (always visible) ────────────────────────────────────────────
const PRIMARY_TABS = [
  { to: '/dashboard',  label: 'Home',    icon: Home },
  { to: '/parking',    label: 'Parking', icon: ParkingCircle },
  { to: '/maps',       label: 'Map',     icon: Map },
  { to: '/form-teams', label: 'Teams',   icon: Users },
];

// ── More sheet links ──────────────────────────────────────────────────────────
const MORE_LINKS = [
  { to: '/announcements', label: 'Announcements', icon: Bell,           desc: 'Campus notices' },
  { to: '/raise-query',   label: 'Raise Query',   icon: MessageSquare,  desc: 'Get support' },
  { to: '/analytics',     label: 'Analytics',     icon: BarChart2,      desc: 'Usage insights' },
  { to: '/help',          label: 'Help',           icon: HelpCircle,     desc: 'Campus guide & staff' },
  { to: '/settings',      label: 'Settings',       icon: Settings,       desc: 'Preferences & profile' },
];

const ROLE_COLORS = {
  admin:           { bg: 'bg-amber-500/15',  text: 'text-amber-400',  border: 'border-amber-500/25',  label: 'Admin' },
  'teaching-staff': { bg: 'bg-blue-500/15',   text: 'text-blue-400',   border: 'border-blue-500/25',   label: 'Teaching Staff' },
  staff:           { bg: 'bg-purple-500/15', text: 'text-purple-400', border: 'border-purple-500/25', label: 'Staff' },
  student:         { bg: 'bg-accent/12',     text: 'text-accent',     border: 'border-accent/20',     label: 'Student' },
};

// ── Tab button ────────────────────────────────────────────────────────────────
function TabButton({ to, label, icon: Icon }) {
  return (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-colors duration-200 ${
          isActive ? 'text-accent' : 'text-slate-500 hover:text-slate-300'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {/* Top indicator line */}
          {isActive && (
            <motion.span
              layoutId="nav-indicator"
              className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-accent rounded-full"
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            />
          )}
          <motion.div
            animate={{ scale: isActive ? 1.08 : 1 }}
            transition={{ type: 'spring', stiffness: 400, damping: 28 }}
          >
            <Icon
              size={21}
              strokeWidth={isActive ? 2.4 : 1.7}
              aria-hidden
            />
          </motion.div>
          <span className={`text-[10px] font-semibold leading-none ${isActive ? 'text-accent' : ''}`}>
            {label}
          </span>
        </>
      )}
    </NavLink>
  );
}

// ── More sheet link row ───────────────────────────────────────────────────────
function SheetLink({ to, label, desc, icon: Icon, onClick }) {
  return (
    <NavLink
      to={to}
      onClick={onClick}
      className={({ isActive }) =>
        `flex items-center gap-3.5 px-4 py-3 rounded-xl transition-all duration-200 group ${
          isActive
            ? 'bg-accent/12 text-accent'
            : 'text-slate-300 hover:bg-white/6 active:bg-white/10'
        }`
      }
    >
      {({ isActive }) => (
        <>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors ${isActive ? 'bg-accent/20' : 'bg-white/6 group-hover:bg-white/10'}`}>
            <Icon size={17} strokeWidth={isActive ? 2.2 : 1.8} />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold leading-tight">{label}</p>
            <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
          </div>
          <ChevronRight size={15} className={`flex-shrink-0 transition-opacity ${isActive ? 'opacity-60' : 'opacity-0 group-hover:opacity-30'}`} />
        </>
      )}
    </NavLink>
  );
}

// ── Main component ────────────────────────────────────────────────────────────
export default function BottomNav() {
  const [sheetOpen, setSheetOpen] = useState(false);
  const { user, logout } = useUser();
  const { notifications } = useNotification();
  const navigate = useNavigate();

  const unreadCount = notifications.filter((n) => !n.read).length;
  const roleStyle = ROLE_COLORS[user?.role] ?? ROLE_COLORS.student;
  const avatarLetter = (user?.name ?? 'U').trim().charAt(0).toUpperCase();

  const closeSheet = () => setSheetOpen(false);

  const handleLogout = () => {
    closeSheet();
    logout();
    navigate('/login');
  };

  return (
    <>
      {/* ── Fixed bottom bar (mobile/tablet only) ── */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40"
        aria-label="Primary navigation"
      >
        {/* Frosted glass background */}
        <div
          className="absolute inset-0 bg-bg/90 backdrop-blur-xl border-t border-borderSoft"
          aria-hidden
        />

        {/* Safe-area bump for iOS */}
        <div className="relative flex items-stretch h-[60px] pb-safe">
          {PRIMARY_TABS.map((tab) => (
            <TabButton key={tab.to} {...tab} />
          ))}

          {/* More button */}
          <button
            type="button"
            onClick={() => setSheetOpen(true)}
            aria-label="More navigation options"
            aria-expanded={sheetOpen}
            className={`relative flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-colors duration-200 ${
              sheetOpen ? 'text-accent' : 'text-slate-500 hover:text-slate-300'
            }`}
          >
            {sheetOpen && (
              <motion.span
                layoutId="nav-indicator"
                className="absolute top-0 left-1/2 -translate-x-1/2 w-6 h-0.5 bg-accent rounded-full"
                transition={{ type: 'spring', stiffness: 380, damping: 34 }}
              />
            )}
            {/* Notification dot on More icon */}
            <div className="relative">
              <MoreHorizontal size={21} strokeWidth={1.7} aria-hidden />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1.5 min-w-[14px] h-3.5 px-0.5 flex items-center justify-center bg-red-500 text-white text-[9px] font-bold rounded-full leading-none">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-semibold leading-none">More</span>
          </button>
        </div>
      </nav>

      {/* ── Bottom sheet ── */}
      <AnimatePresence>
        {sheetOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              key="sheet-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
              onClick={closeSheet}
              aria-hidden
            />

            {/* Sheet panel */}
            <motion.div
              key="sheet-panel"
              initial={{ y: '100%', opacity: 0.8 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: '100%', opacity: 0.8 }}
              transition={{ type: 'spring', stiffness: 320, damping: 34, mass: 0.9 }}
              className="lg:hidden fixed bottom-0 left-0 right-0 z-50 flex flex-col"
              style={{
                background: 'linear-gradient(160deg, rgba(14,22,38,0.98) 0%, rgba(11,18,32,0.99) 100%)',
                borderTop: '1px solid rgba(255,255,255,0.1)',
                borderRadius: '24px 24px 0 0',
                maxHeight: '88vh',
              }}
              role="dialog"
              aria-modal="true"
              aria-label="More navigation"
            >
              {/* Drag handle */}
              <div className="flex justify-center pt-3 pb-2 flex-shrink-0">
                <div className="w-9 h-1 rounded-full bg-white/15" />
              </div>

              {/* Header */}
              <div className="flex items-center justify-between px-5 pb-3 flex-shrink-0">
                <p className="text-xs font-bold uppercase tracking-widest text-slate-500">More</p>
                <button
                  type="button"
                  onClick={closeSheet}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/8 transition-colors"
                  aria-label="Close menu"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 overflow-y-auto overscroll-contain px-3 pb-3">
                {/* User identity card */}
                <div className="flex items-center gap-3 px-4 py-3.5 mb-2 rounded-2xl bg-white/4 border border-white/6">
                  <div className="w-11 h-11 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center flex-shrink-0">
                    <span className="text-accent font-bold text-base">{avatarLetter}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-bold text-white truncate">{user?.name ?? 'User'}</p>
                    <p className="text-xs text-slate-400 truncate mt-0.5">{user?.email ?? ''}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2 py-1 rounded-lg border flex-shrink-0 ${roleStyle.bg} ${roleStyle.text} ${roleStyle.border}`}>
                    {roleStyle.label}
                  </span>
                </div>

                {/* Admin shortcut */}
                {user?.role === 'admin' && (
                  <SheetLink
                    to="/admin"
                    label="Admin Panel"
                    desc="System controls"
                    icon={Shield}
                    onClick={closeSheet}
                  />
                )}

                {/* More links */}
                <div className="space-y-0.5 mt-1">
                  {MORE_LINKS.map((link) => (
                    <SheetLink key={link.to} {...link} onClick={closeSheet} />
                  ))}
                </div>

                {/* Divider + Logout */}
                <div className="mt-3 pt-3 border-t border-white/6">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/8 active:bg-red-500/15 transition-colors duration-200 group"
                  >
                    <div className="w-9 h-9 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0 group-hover:bg-red-500/18 transition-colors">
                      <LogOut size={17} strokeWidth={1.8} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className="text-sm font-semibold">Log out</p>
                      <p className="text-xs text-red-400/60 mt-0.5">End your session</p>
                    </div>
                  </button>
                </div>

                {/* Bottom breathing room */}
                <div className="h-4" />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
