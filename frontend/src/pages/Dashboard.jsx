import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Sparkles,
  MessageSquare,
  ParkingCircle,
  Bell,
  Users,
  Shield,
  FileText,
  AlertTriangle,
  LayoutDashboard,
  TrendingUp,
} from "lucide-react";
import { predictNextAvailability } from "../store/parkingOccupancyStore";
import { useUserActivity } from "../context/UserActivityContext";
import { useUser } from "../context/UserContext";
import { getQueries, getParkingStatus, getAnnouncements } from "../services/api";
import { getLogs } from "../system/auditLog";
import { generateSystemAlerts } from "../system/alertEngine";
import { getDecryptedStudents } from "../utils/secureData";
import { useLiveParkingZones } from "../hooks/useLiveParkingZones";

const fadeUp = { initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 } };
const transition = { duration: 0.35, ease: [0, 0, 0.2, 1] };

// ── Shared stat card ──────────────────────────────────────────────────────────
function StatCard({ label, value, sub, icon: Icon, to, accent = false, delay = 0 }) {
  const inner = (
    <motion.div
      {...fadeUp}
      transition={{ ...transition, delay }}
      className={`relative rounded-xl border p-5 transition-all duration-300 hover:shadow-md group ${
        to
          ? "cursor-pointer hover:-translate-y-0.5"
          : ""
      } bg-surfaceCard border-slate-200/80 shadow-softCard hover:border-accent/30`}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-accent/10">
          <Icon className="w-4 h-4 text-accent" />
        </div>
        {to && (
          <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-accent transition-colors opacity-0 group-hover:opacity-100" />
        )}
      </div>
      <p className={`text-2xl sm:text-3xl font-bold font-display ${accent ? "text-accent" : "text-slate-900"}`}>
        {value}
      </p>
      <p className="text-xs font-semibold text-slate-700 mt-1">{label}</p>
      <p className="text-xs text-slate-500 mt-0.5">{sub}</p>
    </motion.div>
  );
  return to ? <Link to={to}>{inner}</Link> : inner;
}

// ── Action card (staff / admin quick links) ───────────────────────────────────
function ActionCard({ to, icon: Icon, title, sub, delay = 0 }) {
  return (
    <motion.div {...fadeUp} transition={{ ...transition, delay }}>
      <Link
        to={to}
        className="flex items-center gap-4 p-5 rounded-xl bg-surfaceCard border border-slate-200 shadow-softCard hover:shadow-md hover:border-accent/30 hover:-translate-y-0.5 transition-all duration-300 group"
      >
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent/10 text-accent flex-shrink-0 group-hover:bg-accent/20 transition-colors">
          <Icon className="w-5 h-5" />
        </span>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-slate-900 truncate">{title}</p>
          <p className="text-xs text-slate-500 mt-0.5 truncate">{sub}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-accent transition-colors flex-shrink-0" />
      </Link>
    </motion.div>
  );
}

export default function Dashboard() {
  const { user } = useUser();
  const predictedAvailability = predictNextAvailability();
  const { mostUsedModule, mostUsedPath, mostActiveTimeSlot } = useUserActivity();
  const showSuggestion = mostUsedModule && mostUsedPath && mostUsedPath !== "/dashboard";

  const [queries, setQueries] = useState([]);
  const [parkingSlots, setParkingSlots] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [adminAlerts, setAdminAlerts] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const { zones: liveZones } = useLiveParkingZones();

  const role = user?.role ?? "student";

  useEffect(() => {
    if (role !== "admin") return;
    let cancelled = false;
    setAdminLoading(true);
    Promise.all([getQueries(), getParkingStatus(), getAnnouncements()])
      .then(([q, p, a]) => {
        if (cancelled) return;
        setQueries(q);
        setParkingSlots(p);
        setAnnouncements(a);
        const logs = getLogs();
        try {
          const students = getDecryptedStudents();
          setAdminAlerts(generateSystemAlerts(q, p, students, logs));
        } catch {
          setAdminAlerts(generateSystemAlerts(q, p, [], logs));
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setAdminLoading(false); });
    return () => { cancelled = true; };
  }, [role]);

  const parkingOccupied = parkingSlots.filter((s) => s?.status === "occupied").length;
  const parkingTotal = parkingSlots.length;
  const parkingPct = parkingTotal ? Math.round((parkingOccupied / parkingTotal) * 100) : 0;

  const liveTotalCapacity = liveZones.reduce((s, z) => s + z.capacity, 0);
  const liveTotalOccupied = liveZones.reduce((s, z) => s + z.occupied, 0);
  const liveTotalAvailable = liveZones.reduce((s, z) => s + z.available, 0);
  const liveOccupiedPct = liveTotalCapacity ? Math.round((liveTotalOccupied / liveTotalCapacity) * 100) : null;
  const liveAvailablePct = liveTotalCapacity ? Math.round((liveTotalAvailable / liveTotalCapacity) * 100) : null;
  const openQueries = queries.filter((q) => q?.status === "Open").length;

  const greetingMap = {
    admin: { prefix: "System overview", highlight: "manage your campus" },
    staff: { prefix: "Staff dashboard", highlight: "queries & parking" },
  };
  const greeting = greetingMap[role] ?? { prefix: "Welcome back", highlight: "manage your campus" };

  return (
    <div className="space-y-8 pb-4">
      <motion.div {...fadeUp} transition={{ duration: 0.45 }}>

        {/* ── Hero ── */}
        <div className="relative rounded-2xl bg-bg border border-borderSoft overflow-hidden p-6 sm:p-8">
          <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-br from-accent/6 via-transparent to-transparent pointer-events-none" />

          <div className="relative z-10">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-accent mb-2">
                  {greeting.prefix}
                </p>
                <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display leading-tight">
                  {role !== "admin" && role !== "staff" ? (
                    <>Hello, <span className="text-accent">{user?.name?.split(" ")[0] ?? "there"}</span> 👋</>
                  ) : (
                    <><span className="text-accent">{greeting.highlight}</span> seamlessly</>
                  )}
                </h1>
                <p className="text-sm text-slate-400 mt-2 max-w-lg">
                  {role === "admin" && "Real-time system metrics, alerts, and quick access to admin tools."}
                  {role === "staff" && "Review queries and manage parking availability across campus."}
                  {role !== "admin" && role !== "staff" && "Real-time updates and smart analytics for your campus ecosystem."}
                </p>

                {predictedAvailability != null && role !== "admin" && (
                  <div className="flex items-center gap-2 mt-3">
                    <TrendingUp className="w-3.5 h-3.5 text-accent" />
                    <p className="text-xs text-slate-400">
                      Predicted next hour parking:{" "}
                      <span className="text-accent font-semibold">{predictedAvailability}% available</span>
                    </p>
                  </div>
                )}
              </div>

              <Link
                to={role === "admin" ? "/admin" : "/parking"}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-bg font-bold text-sm shadow-md hover:opacity-90 active:scale-[0.97] transition-all duration-200 self-start sm:self-center flex-shrink-0"
              >
                {role === "admin" ? "Admin Panel" : "Explore"}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* ── Activity suggestion ── */}
        {showSuggestion && role !== "admin" && role !== "staff" && (
          <motion.div
            {...fadeUp}
            transition={{ ...transition, delay: 0.05 }}
            className="mt-4 flex flex-wrap items-center gap-4 rounded-xl bg-surfaceCard border border-slate-200 shadow-softCard p-4 sm:p-5"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-accent/12 text-accent">
                <Sparkles className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-sm text-slate-900 font-semibold truncate">
                  You might want to check {mostUsedModule}
                </p>
                {mostActiveTimeSlot && (
                  <p className="text-xs text-slate-500 mt-0.5">Most active around {mostActiveTimeSlot}</p>
                )}
              </div>
            </div>
            <Link
              to={mostUsedPath}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-accent text-bg font-semibold text-xs hover:opacity-90 transition-opacity flex-shrink-0"
            >
              Go <ArrowRight className="w-3 h-3" />
            </Link>
          </motion.div>
        )}
      </motion.div>

      {/* ── Student / Teaching Staff overview ── */}
      {(role === "student" || role === "teaching-staff") && (
        <motion.section {...fadeUp} transition={{ ...transition, delay: 0.08 }}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Your overview</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <StatCard
              label="Parking"
              value={liveAvailablePct != null ? `${liveAvailablePct}%` : predictedAvailability != null ? `${predictedAvailability}%` : "—"}
              sub={liveAvailablePct != null ? `${liveTotalAvailable} slots free` : "Predicted availability"}
              icon={ParkingCircle}
              to="/parking"
              accent
              delay={0}
            />
            <StatCard label="Raise Query" value="Submit" sub="Get campus support" icon={MessageSquare} to="/raise-query" delay={0.04} />
            <StatCard label="Teams" value="Find" sub="Match teammates" icon={Users} to="/form-teams" delay={0.08} />
            <StatCard label="Announcements" value="View" sub="Latest campus updates" icon={Bell} to="/announcements" delay={0.12} />
          </div>
        </motion.section>
      )}

      {/* ── Staff controls ── */}
      {role === "staff" && (
        <motion.section {...fadeUp} transition={{ ...transition, delay: 0.08 }}>
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 mb-4">Staff controls</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
            <ActionCard to="/raise-query"    icon={MessageSquare} title="Queries to review"    sub="View and update query status" delay={0} />
            <ActionCard to="/parking"        icon={ParkingCircle} title="Parking management"   sub="Update slot availability" delay={0.04} />
            <ActionCard to="/announcements"  icon={Bell}          title="Announcements"         sub="View campus notices" delay={0.08} />
          </div>
        </motion.section>
      )}

      {/* ── Admin system overview ── */}
      {role === "admin" && (
        <motion.section {...fadeUp} transition={{ ...transition, delay: 0.08 }} className="space-y-5">
          <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400 flex items-center gap-2">
            <LayoutDashboard className="w-4 h-4 text-accent" />
            System overview
          </h2>

          {adminLoading ? (
            <div className="rounded-2xl bg-surfaceCard border border-slate-200 p-12 flex items-center justify-center gap-3">
              <div className="h-6 w-6 rounded-full border-2 border-accent border-t-transparent animate-spin" />
              <span className="text-sm text-slate-500">Loading system data…</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <StatCard label="Queries" value={String(queries.length)} sub={`${openQueries} open`} icon={MessageSquare} delay={0} />
                <StatCard
                  label="Parking"
                  value={liveOccupiedPct != null ? `${liveOccupiedPct}%` : `${parkingPct}%`}
                  sub={liveOccupiedPct != null ? `${liveTotalAvailable} available` : "Occupied"}
                  icon={ParkingCircle}
                  accent
                  delay={0.04}
                />
                <StatCard label="Announcements" value={String(announcements.length)} sub="Active" icon={Bell} delay={0.08} />
                <StatCard label="Admin Panel" value="→" sub="Full controls" icon={Shield} to="/admin" delay={0.12} />
              </div>

              {adminAlerts.length > 0 && (
                <div className="rounded-xl bg-amber-500/8 border border-amber-500/20 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-amber-400 flex items-center gap-2 mb-3">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    System Alerts
                  </p>
                  <ul className="space-y-2">
                    {adminAlerts.map((a, i) => (
                      <li key={i} className="flex items-center gap-3 text-sm">
                        <span
                          className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${
                            a.type === "flag"    ? "bg-blue-500/15 text-blue-400"
                            : a.type === "warning" ? "bg-amber-500/15 text-amber-400"
                            : "bg-red-500/15 text-red-400"
                          }`}
                        >
                          {a.type}
                        </span>
                        <span className="text-slate-300 text-xs">{a.message}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-accent text-bg font-bold text-sm shadow-md hover:opacity-90 transition-opacity"
                >
                  <Shield className="w-4 h-4" />
                  Admin Panel
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold text-sm hover:border-accent/40 transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  System Logs
                </Link>
              </div>
            </>
          )}
        </motion.section>
      )}

      {/* ── Fallback ── */}
      {role !== "student" && role !== "teaching-staff" && role !== "staff" && role !== "admin" && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {[
            { label: "Queries",       value: "—", sub: "View in Raise Query",   icon: MessageSquare },
            { label: "Parking",       value: predictedAvailability != null ? `${predictedAvailability}%` : "—", sub: "Predicted availability", icon: ParkingCircle, accent: true },
            { label: "Teams",         value: "—", sub: "Form Teams",             icon: Users },
            { label: "Announcements", value: "—", sub: "Updates",               icon: Bell },
          ].map((s, i) => (
            <StatCard key={s.label} {...s} delay={i * 0.05} />
          ))}
        </div>
      )}
    </div>
  );
}
