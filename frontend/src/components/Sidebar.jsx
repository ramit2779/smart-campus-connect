import { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  ParkingCircle,
  Users,
  Bell,
  Shield,
  HelpCircle,
  Map,
  MessageSquare,
  BarChart2,
  Settings,
  ChevronRight,
} from "lucide-react";
import { useUser } from "../context/UserContext";

function useIsDesktop() {
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(min-width: 1024px)").matches : true
  );
  useEffect(() => {
    const m = window.matchMedia("(min-width: 1024px)");
    const f = () => setIsDesktop(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return isDesktop;
}

const NAV_ITEMS = [
  { to: "/dashboard",    label: "Dashboard",     icon: Home },
  { to: "/parking",      label: "Parking",        icon: ParkingCircle },
  { to: "/maps",         label: "Maps",           icon: Map },
  { to: "/announcements",label: "Announcements",  icon: Bell },
  { to: "/form-teams",   label: "Teams",          icon: Users },
  { to: "/raise-query",  label: "Raise Query",    icon: MessageSquare },
  { to: "/analytics",    label: "Analytics",      icon: BarChart2 },
  { to: "/help",         label: "Help",           icon: HelpCircle },
  { to: "/settings",     label: "Settings",       icon: Settings },
];

const ADMIN_ITEM = { to: "/admin", label: "Admin Panel", icon: Shield };

export default function Sidebar({ isOpen, onClose }) {
  const isDesktop = useIsDesktop();
  const { user } = useUser();
  const isAdmin = user?.role === "admin";

  const linkStyle = ({ isActive }) =>
    `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
      isActive
        ? "bg-accent/15 text-accent font-semibold"
        : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
    }`;

  const panel = (
    <div className="w-64 min-w-64 h-full bg-bg border-r border-borderSoft flex flex-col">
      {/* Logo */}
      <div className="px-5 pt-6 pb-5 border-b border-borderSoft">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <span className="text-bg font-bold text-sm font-display">C</span>
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white font-display leading-none">
              CampusLink
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">Smart Campus Connect</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-0.5">
        <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-600">
          Navigation
        </p>
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={linkStyle}
            onClick={!isDesktop ? onClose : undefined}
          >
            <Icon size={17} className="flex-shrink-0" />
            <span className="flex-1">{label}</span>
            <ChevronRight
              size={13}
              className="opacity-0 group-hover:opacity-40 transition-opacity flex-shrink-0"
            />
          </NavLink>
        ))}

        {isAdmin && (
          <>
            <p className="px-3 mt-4 mb-2 text-[10px] font-bold uppercase tracking-widest text-slate-600">
              Admin
            </p>
            <NavLink
              to={ADMIN_ITEM.to}
              className={({ isActive }) =>
                `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all duration-200 ${
                  isActive
                    ? "bg-amber-500/15 text-amber-400 font-semibold"
                    : "text-slate-400 hover:bg-white/5 hover:text-slate-100"
                }`
              }
              onClick={!isDesktop ? onClose : undefined}
            >
              <ADMIN_ITEM.icon size={17} className="flex-shrink-0" />
              <span className="flex-1">{ADMIN_ITEM.label}</span>
            </NavLink>
          </>
        )}
      </nav>

      {/* Footer */}
      <div className="px-5 py-4 border-t border-borderSoft">
        {user && (
          <div className="flex items-center gap-2.5 mb-3">
            <div className="w-7 h-7 rounded-full bg-accent/20 flex items-center justify-center flex-shrink-0">
              <span className="text-accent text-xs font-bold">
                {(user.name ?? "U").charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-xs font-medium text-slate-300 truncate">{user.name ?? "User"}</p>
              <p className="text-[10px] text-slate-600 truncate capitalize">
                {user.role?.replace("-", " ") ?? ""}
              </p>
            </div>
          </div>
        )}
        <p className="text-[10px] text-slate-700">© 2026 CampusLink</p>
      </div>
    </div>
  );

  return (
    <>
      {!isDesktop && isOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          onClick={onClose}
        />
      )}
      <aside
        className={
          isDesktop
            ? `flex-shrink-0 overflow-hidden transition-[width] duration-300 ease-in-out ${isOpen ? "w-64" : "w-0"}`
            : `fixed top-0 left-0 bottom-0 z-50 w-64 transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full"}`
        }
      >
        <div
          className={
            isDesktop
              ? `w-64 min-w-64 h-full transition-transform duration-300 ease-in-out ${isOpen ? "translate-x-0" : "-translate-x-full"}`
              : "h-full"
          }
        >
          {panel}
        </div>
      </aside>
    </>
  );
}
