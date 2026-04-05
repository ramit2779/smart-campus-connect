import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  getQueries,
  updateQueryStatus,
  getParkingStatus,
  updateParkingSlot,
  getAnnouncements,
  deleteAnnouncement,
} from "../services/api";
import { useUser } from "../context/UserContext";
import { getDecryptedStudents } from "../utils/secureData";
import { getPredictionLogs, clearPredictionLogs } from "../store/aiPredictionLogStore";
import { logAction, getLogs } from "../system/auditLog";
import { generateSystemAlerts } from "../system/alertEngine";
import {
  LayoutDashboard,
  Users,
  MessageSquare,
  ParkingCircle,
  AlertTriangle,
  Edit2,
  Trash2,
  Shield,
  ListChecks,
  ScrollText,
  Activity,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";
import { getBackendApiUrl } from "../config/env";

const QUERY_STATUSES = ["Open", "In Progress", "Resolved"];

const TABS = [
  { id: "summary", label: "Dashboard Summary", icon: LayoutDashboard },
  { id: "users", label: "Total Users", icon: Users },
  { id: "queries", label: "Total Queries", icon: MessageSquare },
  { id: "parking", label: "Parking Status", icon: ParkingCircle },
  { id: "alerts", label: "AI Alerts", icon: AlertTriangle },
  { id: "logs", label: "System Logs", icon: ScrollText },
  { id: "diagnostics", label: "Self-Diagnostic", icon: Activity },
];

const sectionTransition = { duration: 0.25, ease: [0, 0, 0.2, 1] };

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatAuditTimestamp(date) {
  if (!date) return "—";
  const d = date instanceof Date ? date : new Date(date);
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export default function AdminPanel() {
  const { user } = useUser();
  const [activeTab, setActiveTab] = useState("summary");
  const [loading, setLoading] = useState(true);
  const [queries, setQueries] = useState([]);
  const [parkingSlots, setParkingSlots] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [students, setStudents] = useState(() => {
    try {
      return [...getDecryptedStudents()];
    } catch (e) {
      if (import.meta.env.DEV) console.error("Failed to load student dataset", e);
      return [];
    }
  });
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "", regNo: "", department: "", email: "", cgpa: "", attendance: "",
  });
  const [predictionLogs, setPredictionLogs] = useState(getPredictionLogs);
  const [systemLogs, setSystemLogs] = useState(getLogs);
  const [logRoleFilter, setLogRoleFilter] = useState("");
  const [logActionFilter, setLogActionFilter] = useState("");
  const [diagRunning, setDiagRunning] = useState(false);
  const [diagChecks, setDiagChecks] = useState([]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const [q, p, a] = await Promise.all([
          getQueries(),
          getParkingStatus(),
          getAnnouncements(),
        ]);
        if (!cancelled) {
          setQueries(q);
          setParkingSlots(p);
          setAnnouncements(a);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => setPredictionLogs(getPredictionLogs()), 2000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (activeTab !== "logs") return;
    const interval = setInterval(() => setSystemLogs(getLogs()), 1500);
    setSystemLogs(getLogs());
    return () => clearInterval(interval);
  }, [activeTab]);

  const handleQueryStatusChange = async (id, status) => {
    try {
      const updated = await updateQueryStatus(id, status, user?.role ?? "admin");
      if (updated) {
        setQueries((prev) => prev.map((q) => (q.id === id ? updated : q)));
        logAction(user?.name ?? user?.email ?? "admin", user?.role ?? "admin", "query_status_update", { queryId: id, status });
        toast.success("Query status updated.");
      }
    } catch (err) {
      toast.error(err?.message ?? "Failed to update query status.");
    }
  };

  const markResolved = (q) => {
    handleQueryStatusChange(q.id, "Resolved");
  };

  const handleParkingToggle = async (id) => {
    const slot = parkingSlots.find((s) => s.id === id);
    if (!slot) return;
    const newStatus = slot.status === "free" ? "occupied" : "free";
    try {
      const updated = await updateParkingSlot(id, newStatus, user?.role ?? "admin");
      if (updated) {
        setParkingSlots((prev) => prev.map((s) => (s.id === id ? updated : s)));
        logAction(user?.name ?? user?.email ?? "admin", user?.role ?? "admin", "parking_change", { slotId: id, newStatus });
        toast.success(`Slot set to ${newStatus}.`);
      }
    } catch (err) {
      toast.error(err?.message ?? "Failed to update parking slot.");
    }
  };

  const handleDeleteAnnouncement = async (id) => {
    try {
      const removed = await deleteAnnouncement(id, user?.role ?? "admin");
      if (removed) {
        setAnnouncements((prev) => prev.filter((a) => a.id !== id));
        logAction(user?.name ?? user?.email ?? "admin", user?.role ?? "admin", "admin_announcement_delete", { announcementId: id });
        toast.success("Announcement deleted.");
      }
    } catch (err) {
      toast.error(err?.message ?? "Failed to delete announcement.");
    }
  };

  const startEditStudent = (s) => {
    setEditingStudentId(s.id);
    setEditForm({
      name: s.name,
      regNo: s.regNo,
      department: s.department,
      email: s.email,
      cgpa: String(s.cgpa ?? ""),
      attendance: String(s.attendance ?? ""),
    });
  };

  const saveEditStudent = () => {
    if (!editingStudentId) return;
    const cgpa = parseFloat(editForm.cgpa);
    const attendance = parseInt(editForm.attendance, 10);
    setStudents((prev) =>
      prev.map((s) =>
        s.id === editingStudentId
          ? {
              ...s,
              name: editForm.name,
              regNo: editForm.regNo,
              department: editForm.department,
              email: editForm.email,
              cgpa: Number.isFinite(cgpa) ? cgpa : s.cgpa,
              attendance: Number.isFinite(attendance) ? attendance : s.attendance,
            }
          : s
      )
    );
    setEditingStudentId(null);
    toast.success("Student updated (simulation).");
  };

  const cancelEditStudent = () => setEditingStudentId(null);

  const deleteStudentSim = (id) => {
    const student = students.find((s) => s.id === id);
    if (student) {
      logAction(user?.name ?? user?.email ?? "admin", user?.role ?? "admin", "student_delete", { studentId: id, regNo: student.regNo, name: student.name });
    }
    setStudents((prev) => prev.filter((s) => s.id !== id));
    toast.success("Student removed (simulation).");
  };

  const runDiagnostics = useCallback(async () => {
    setDiagRunning(true);
    const checks = [];

    // 1. Frontend app
    checks.push({ name: 'Frontend App', status: 'ok', message: 'React app running normally' });

    // 2. Backend API (use already-loaded data as proxy)
    if (parkingSlots.length > 0 || queries.length > 0) {
      checks.push({ name: 'Backend API', status: 'ok', message: 'API responding — data loaded successfully' });
    } else {
      checks.push({ name: 'Backend API', status: 'warning', message: 'No data loaded from API — check if backend server is running' });
    }

    // 3. ESP32 IoT sensor
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 4000);
      const res = await fetch(getBackendApiUrl('/iot/parking'), { signal: controller.signal });
      clearTimeout(timeoutId);
      if (res.ok) {
        const data = await res.json();
        const slotCount = Array.isArray(data) ? data.length : 0;
        if (slotCount > 0) {
          checks.push({ name: 'ESP32 Sensor', status: 'ok', message: `${slotCount} slot(s) reporting live IoT data` });
        } else {
          checks.push({ name: 'ESP32 Sensor', status: 'warning', message: 'IoT endpoint reachable but no sensor data — ESP32 may be offline or not yet configured' });
        }
      } else {
        checks.push({ name: 'ESP32 Sensor', status: 'error', message: `IoT endpoint returned HTTP ${res.status}` });
      }
    } catch {
      checks.push({ name: 'ESP32 Sensor', status: 'warning', message: 'Cannot reach IoT endpoint — start backend server and connect ESP32 to hotspot' });
    }

    // 4. Parking data integrity
    const occupied = parkingSlots.filter((s) => s.status === 'occupied').length;
    const total = parkingSlots.length;
    const pct = total ? Math.round((occupied / total) * 100) : 0;
    if (total === 0) {
      checks.push({ name: 'Parking Data', status: 'warning', message: 'No parking slots in system' });
    } else if (pct > 85) {
      checks.push({ name: 'Parking Data', status: 'warning', message: `High occupancy: ${pct}% full (${occupied}/${total} slots occupied)` });
    } else {
      checks.push({ name: 'Parking Data', status: 'ok', message: `${occupied}/${total} slots occupied (${pct}% — normal load)` });
    }

    // 5. Query backlog
    const openCount = queries.filter((q) => q.status === 'Open').length;
    if (openCount > 10) {
      checks.push({ name: 'Query Backlog', status: 'error', message: `${openCount} open queries — high backlog, action required` });
    } else if (openCount > 5) {
      checks.push({ name: 'Query Backlog', status: 'warning', message: `${openCount} open queries — consider resolving pending items` });
    } else {
      checks.push({ name: 'Query Backlog', status: 'ok', message: `${openCount} open ${openCount === 1 ? 'query' : 'queries'} — backlog is healthy` });
    }

    // 6. Student data
    if (students.length === 0) {
      checks.push({ name: 'Student Database', status: 'error', message: 'No student records loaded — check secureData utility' });
    } else {
      checks.push({ name: 'Student Database', status: 'ok', message: `${students.length} student records loaded successfully` });
    }

    setDiagChecks(checks);
    setDiagRunning(false);
  }, [parkingSlots, queries, students]);

  useEffect(() => {
    if (activeTab === 'diagnostics') runDiagnostics();
  }, [activeTab, runDiagnostics]);

  const handleClearLogs = () => {
    clearPredictionLogs();
    setPredictionLogs([]);
    logAction(user?.name ?? user?.email ?? "admin", user?.role ?? "admin", "admin_clear_ai_logs", {});
    toast.success("AI prediction logs cleared.");
  };

  const parkingByArea = parkingSlots.reduce((acc, slot) => {
    const area = slot.area || "Other";
    if (!acc[area]) acc[area] = [];
    acc[area].push(slot);
    return acc;
  }, {});

  const totalQueries = queries.length;
  const openQueries = queries.filter((q) => q.status === "Open").length;
  const resolvedQueries = queries.filter((q) => q.status === "Resolved").length;
  const parkingOccupied = parkingSlots.filter((s) => s.status === "occupied").length;
  const parkingTotal = parkingSlots.length;
  const parkingPct = parkingTotal ? Math.round((parkingOccupied / parkingTotal) * 100) : 0;

  const uniqueLogRoles = [...new Set(systemLogs.map((l) => l.role).filter(Boolean))].sort();
  const uniqueLogActions = [...new Set(systemLogs.map((l) => l.action).filter(Boolean))].sort();
  const filteredSystemLogs = systemLogs
    .filter((l) => !logRoleFilter || l.role === logRoleFilter)
    .filter((l) => !logActionFilter || l.action === logActionFilter)
    .sort((a, b) => {
      const ta = a.timestamp instanceof Date ? a.timestamp.getTime() : new Date(a.timestamp).getTime();
      const tb = b.timestamp instanceof Date ? b.timestamp.getTime() : new Date(b.timestamp).getTime();
      return tb - ta;
    });

  const systemAlerts = generateSystemAlerts(queries, parkingSlots, students, getLogs());

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white font-display">Admin Panel</h1>
          <p className="text-slate-400 mt-1">Loading…</p>
        </div>
        <div className="rounded-xl2 bg-surfaceCard border border-borderSoft p-12 flex items-center justify-center">
          <div className="h-8 w-8 rounded-full border-2 border-accent border-t-transparent animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={sectionTransition}
        className="relative rounded-xl3 bg-bg border border-borderSoft p-6 overflow-hidden"
      >
        <div className="absolute left-0 top-0 bottom-0 w-1 bg-accent rounded-l" aria-hidden />
        <div className="absolute inset-0 bg-gradient-to-br from-accent/8 via-transparent to-transparent" />
        <div className="relative z-10 flex flex-wrap items-center gap-4">
          <Shield className="w-8 h-8 text-accent" aria-hidden />
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white font-display">Admin Panel</h1>
            <p className="text-slate-400 mt-0.5">Dashboard summary, users, queries, parking, and AI alerts.</p>
          </div>
        </div>
      </motion.div>

      {/* Tabs */}
      <div className="rounded-xl2 bg-surfaceCard border border-borderSoft shadow-softCard overflow-hidden">
        <div className="flex border-b border-borderSoft overflow-x-auto">
          {TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-5 py-4 text-sm font-medium whitespace-nowrap transition-colors border-b-2 -mb-px ${
                activeTab === tab.id
                  ? "border-accent text-accent bg-accent/8"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-100/80"
              }`}
            >
              <tab.icon className="w-4 h-4 shrink-0" />
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6 min-h-[420px]">
          <AnimatePresence mode="wait">
            {/* Dashboard Summary */}
            {activeTab === "summary" && (
              <motion.div
                key="summary"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
                className="space-y-6"
              >
                <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                  <LayoutDashboard className="w-5 h-5 text-accent" />
                  Dashboard Summary
                </h2>
                {systemAlerts.length > 0 && (
                  <div className="rounded-xl2 bg-bg border border-borderSoft p-4 space-y-2">
                    <p className="text-sm font-medium text-slate-400">System alerts</p>
                    <ul className="space-y-2">
                      {systemAlerts.map((a, i) => (
                        <li key={i} className="flex items-center gap-3 text-sm">
                          <span
                            className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-medium ${
                              a.type === "flag"
                                ? "bg-blue-500/20 text-blue-400"
                                : a.type === "warning"
                                  ? "bg-amber-500/20 text-amber-400"
                                  : "bg-red-500/20 text-red-400"
                            }`}
                          >
                            {a.type}
                          </span>
                          <span className="text-slate-300">{a.message}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    { label: "Total Users", value: students.length, sub: "Students (simulated)", highlight: true },
                    { label: "Total Queries", value: totalQueries, sub: `${openQueries} open, ${resolvedQueries} resolved` },
                    { label: "Parking Status", value: `${parkingPct}%`, sub: `${parkingOccupied}/${parkingTotal} slots occupied` },
                    { label: "Announcements", value: announcements.length, sub: "Active" },
                  ].map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl2 bg-bg border border-borderSoft p-5 hover:shadow-soft transition-all duration-300"
                    >
                      <p className="text-sm text-slate-400 font-medium">{stat.label}</p>
                      <p className={`text-2xl font-bold mt-1 font-display ${stat.highlight ? "text-accent" : "text-white"}`}>
                        {stat.value}
                      </p>
                      <p className="text-xs text-slate-400 mt-1">{stat.sub}</p>
                    </div>
                  ))}
                </div>
                <p className="text-sm text-slate-700">
                  Use the tabs above to manage users, mark queries resolved, change parking availability, and view AI prediction logs.
                </p>
              </motion.div>
            )}

            {/* Total Users */}
            {activeTab === "users" && (
              <motion.div
                key="users"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-accent" />
                  Total Users
                </h2>
                <p className="text-sm text-slate-700 mb-4">Delete simulated student or edit details (in-memory).</p>
                <div className="rounded-xl2 bg-bg border border-borderSoft overflow-hidden">
                  <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                    <table className="w-full border-collapse">
                      <thead className="sticky top-0 bg-white/8 border-b border-white/10 z-10">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Name</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Reg No</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Year</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Department</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Email</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">CGPA</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Att %</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map((s) => (
                          <tr key={s.id} className="border-b border-white/8 hover:bg-white/5 transition-colors">
                            {editingStudentId === s.id ? (
                              <>
                                <td className="py-2 px-4"><input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border border-white/20 bg-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-accent" placeholder="Name" /></td>
                                <td className="py-2 px-4"><input value={editForm.regNo} onChange={(e) => setEditForm((f) => ({ ...f, regNo: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border border-white/20 bg-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-accent" placeholder="Reg No" /></td>
                                <td className="py-2 px-4 text-sm text-gray-400">—</td>
                                <td className="py-2 px-4"><input value={editForm.department} onChange={(e) => setEditForm((f) => ({ ...f, department: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border border-white/20 bg-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-accent" placeholder="Dept" /></td>
                                <td className="py-2 px-4"><input value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} className="w-full px-2 py-1.5 text-sm rounded-lg border border-white/20 bg-white/10 text-white placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-accent" placeholder="Email" /></td>
                                <td className="py-2 px-4"><input type="number" min="0" max="10" step="0.1" value={editForm.cgpa} onChange={(e) => setEditForm((f) => ({ ...f, cgpa: e.target.value }))} className="w-16 px-2 py-1.5 text-sm rounded-lg border border-slate-600 bg-bg text-white" /></td>
                                <td className="py-2 px-4"><input type="number" min="0" max="100" value={editForm.attendance} onChange={(e) => setEditForm((f) => ({ ...f, attendance: e.target.value }))} className="w-14 px-2 py-1.5 text-sm rounded-lg border border-slate-600 bg-bg text-white" /></td>
                                <td className="py-2 px-4 flex gap-2">
                                  <button type="button" onClick={saveEditStudent} className="px-3 py-1 rounded-lg bg-accent text-bg text-xs font-medium hover:opacity-90">Save</button>
                                  <button type="button" onClick={cancelEditStudent} className="px-3 py-1 rounded-lg bg-slate-600 text-white text-xs font-medium hover:bg-slate-500">Cancel</button>
                                </td>
                              </>
                            ) : (
                              <>
                                <td className="py-3 px-4 text-sm text-white">{s.name}</td>
                                <td className="py-3 px-4 text-sm text-gray-300">{s.regNo}</td>
                                <td className="py-3 px-4 text-sm text-gray-300">{s.year}</td>
                                <td className="py-3 px-4 text-sm text-gray-300">{s.department}</td>
                                <td className="py-3 px-4 text-sm text-gray-300">{s.email}</td>
                                <td className="py-3 px-4 text-sm text-gray-300">{s.cgpa ?? "—"}</td>
                                <td className="py-3 px-4 text-sm text-gray-300">{s.attendance != null ? `${s.attendance}%` : "—"}</td>
                                <td className="py-3 px-4 flex gap-2">
                                  <button type="button" onClick={() => startEditStudent(s)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-accent/15 text-accent text-xs font-medium hover:bg-accent/25"><Edit2 className="w-3.5 h-3.5" /> Edit</button>
                                  <button type="button" onClick={() => deleteStudentSim(s.id)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-red-500/15 text-red-400 text-xs font-medium hover:bg-red-500/25"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                                </td>
                              </>
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Total Queries */}
            {activeTab === "queries" && (
              <motion.div
                key="queries"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <MessageSquare className="w-5 h-5 text-accent" />
                  Total Queries
                </h2>
                <p className="text-sm text-slate-700 mb-4">Change status or mark queries resolved.</p>
                <div className="rounded-xl2 bg-bg border border-borderSoft overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-white/8 border-b border-white/10">
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">ID</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Title</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Description</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Status</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {queries.length === 0 ? (
                          <tr><td colSpan={5} className="py-8 text-center text-slate-500 text-sm">No queries yet.</td></tr>
                        ) : (
                          queries.map((q) => (
                            <tr key={q.id} className="border-b border-white/8 hover:bg-white/5 transition-colors">
                              <td className="py-3 px-4 text-sm text-white">{q.id}</td>
                              <td className="py-3 px-4 text-sm text-white">{q.title}</td>
                              <td className="py-3 px-4 text-sm text-slate-400 max-w-xs truncate" title={q.description}>{q.description}</td>
                              <td className="py-3 px-4">
                                <span className={`text-xs font-medium px-2 py-1 rounded-full ${q.status === "Resolved" ? "bg-green-500/20 text-green-400" : q.status === "In Progress" ? "bg-amber-500/20 text-amber-400" : "bg-accentSoft text-accent"}`}>{q.status}</span>
                              </td>
                              <td className="py-3 px-4 flex gap-2 items-center">
                                <select value={q.status} onChange={(e) => handleQueryStatusChange(q.id, e.target.value)} className="text-sm rounded-lg px-3 py-1.5 bg-bg border border-borderSoft text-white focus:ring-2 focus:ring-accent">
                                  {QUERY_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                                </select>
                                {q.status !== "Resolved" && (
                                  <button type="button" onClick={() => markResolved(q)} className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-green-500/15 text-green-400 text-xs font-medium hover:bg-green-500/25"><ListChecks className="w-3.5 h-3.5" /> Resolve</button>
                                )}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Parking Status */}
            {activeTab === "parking" && (
              <motion.div
                key="parking"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <ParkingCircle className="w-5 h-5 text-accent" />
                  Parking Status
                </h2>
                <p className="text-sm text-slate-700 mb-4">Change parking availability manually by toggling slots.</p>
                <div className="rounded-xl2 bg-bg border border-borderSoft p-6 space-y-6">
                  {Object.entries(parkingByArea).map(([area, slots]) => (
                    <div key={area}>
                      <h3 className="text-sm font-medium text-slate-300 mb-2">{area}</h3>
                      <div className="flex flex-wrap gap-2">
                        {slots.map((slot) => (
                          <div key={slot.id} className="flex items-center gap-2 rounded-xl bg-surfaceCard border border-borderSoft px-4 py-2">
                            <span className="text-sm font-medium text-slate-900">{slot.slotId || slot.id}</span>
                            <span className="text-xs text-slate-500">{slot.vehicleType}</span>
                            <span className={`text-xs px-2 py-0.5 rounded-full ${slot.status === "free" ? "bg-green-500/20 text-green-400" : "bg-amber-500/20 text-amber-400"}`}>{slot.status}</span>
                            <button type="button" onClick={() => handleParkingToggle(slot.id)} className="ml-1 px-3 py-1 rounded-lg bg-accent text-bg text-xs font-medium hover:opacity-90">Toggle</button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                  {parkingSlots.length === 0 && <p className="text-sm text-slate-500">No parking slots in system.</p>}
                </div>
              </motion.div>
            )}

            {/* AI Alerts */}
            {activeTab === "alerts" && (
              <motion.div
                key="alerts"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <AlertTriangle className="w-5 h-5 text-accent" />
                  AI Alerts
                </h2>
                <p className="text-sm text-slate-700 mb-4">View AI prediction logs (anomaly alerts and parking predictions).</p>
                <div className="flex justify-end mb-3">
                  <button type="button" onClick={handleClearLogs} className="px-3 py-1.5 rounded-lg bg-slate-600 text-white text-xs font-medium hover:bg-slate-500">Clear logs</button>
                </div>
                <div className="rounded-xl2 bg-bg border border-borderSoft overflow-hidden">
                  <div className="overflow-x-auto max-h-[360px] overflow-y-auto">
                    <table className="w-full border-collapse">
                      <thead className="sticky top-0 bg-white/8 border-b border-white/10 z-10">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Time</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Type</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Message</th>
                        </tr>
                      </thead>
                      <tbody>
                        {predictionLogs.length === 0 ? (
                          <tr><td colSpan={3} className="py-8 text-center text-slate-500 text-sm">No AI prediction logs yet. Logs appear when anomalies are detected or parking is updated.</td></tr>
                        ) : (
                          predictionLogs.map((log) => (
                            <tr key={log.id} className="border-b border-white/8 hover:bg-white/5 transition-colors">
                              <td className="py-3 px-4 text-sm text-slate-400">{formatDate(log.timestamp)}</td>
                              <td className="py-3 px-4"><span className={`text-xs font-medium px-2 py-1 rounded-full ${log.type === "anomaly" ? "bg-amber-500/20 text-amber-400" : "bg-accentSoft text-accent"}`}>{log.type}</span></td>
                              <td className="py-3 px-4 text-sm text-white">{log.message}</td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {/* System Logs */}
            {activeTab === "logs" && (
              <motion.div
                key="logs"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
              >
                <h2 className="text-lg font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <ScrollText className="w-5 h-5 text-accent" />
                  System Logs
                </h2>
                <p className="text-sm text-slate-700 mb-4">Audit trail. Filter by role or action; sorted by newest first.</p>
                <div className="flex flex-wrap gap-4 mb-4">
                  <label className="flex items-center gap-2">
                    <span className="text-sm text-slate-700">Role</span>
                    <select
                      value={logRoleFilter}
                      onChange={(e) => setLogRoleFilter(e.target.value)}
                      className="rounded-lg px-3 py-1.5 text-sm bg-bg border border-borderSoft text-white focus:ring-2 focus:ring-accent focus:border-accent"
                    >
                      <option value="">All</option>
                      {uniqueLogRoles.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </label>
                  <label className="flex items-center gap-2">
                    <span className="text-sm text-slate-700">Action</span>
                    <select
                      value={logActionFilter}
                      onChange={(e) => setLogActionFilter(e.target.value)}
                      className="rounded-lg px-3 py-1.5 text-sm bg-bg border border-borderSoft text-white focus:ring-2 focus:ring-accent focus:border-accent"
                    >
                      <option value="">All</option>
                      {uniqueLogActions.map((a) => (
                        <option key={a} value={a}>{a}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="rounded-xl2 bg-bg border border-borderSoft overflow-hidden">
                  <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
                    <table className="w-full border-collapse">
                      <thead className="sticky top-0 bg-white/8 border-b border-white/10 z-10">
                        <tr>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Time</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">User</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Role</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Action</th>
                          <th className="text-left py-3 px-4 text-sm font-medium text-gray-300">Metadata</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredSystemLogs.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="py-8 text-center text-slate-500 text-sm">
                              No system logs match the filters.
                            </td>
                          </tr>
                        ) : (
                          filteredSystemLogs.map((log) => (
                            <tr key={log.id} className="border-b border-white/8 hover:bg-white/5 transition-colors">
                              <td className="py-3 px-4 text-sm text-slate-400 whitespace-nowrap">{formatAuditTimestamp(log.timestamp)}</td>
                              <td className="py-3 px-4 text-sm text-white">{log.user || "—"}</td>
                              <td className="py-3 px-4">
                                <span className="text-xs font-medium px-2 py-1 rounded-full bg-accentSoft text-accent">{log.role || "—"}</span>
                              </td>
                              <td className="py-3 px-4 text-sm text-slate-300">{log.action || "—"}</td>
                              <td className="py-3 px-4 text-xs text-slate-500 font-mono max-w-xs truncate" title={log.metadata ? JSON.stringify(log.metadata) : ""}>
                                {log.metadata ? JSON.stringify(log.metadata) : "—"}
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}
            {/* Self-Diagnostic */}
            {activeTab === "diagnostics" && (
              <motion.div
                key="diagnostics"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={sectionTransition}
                className="space-y-5"
              >
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <Activity className="w-5 h-5 text-accent" />
                    Self-Diagnostic Panel
                  </h2>
                  <button
                    type="button"
                    onClick={runDiagnostics}
                    disabled={diagRunning}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent text-bg text-sm font-medium hover:opacity-90 disabled:opacity-50 transition-opacity"
                  >
                    <RefreshCw className={`w-4 h-4 ${diagRunning ? 'animate-spin' : ''}`} />
                    {diagRunning ? 'Running…' : 'Run Diagnostics'}
                  </button>
                </div>
                <p className="text-sm text-slate-700">
                  Checks app health, backend connectivity, ESP32 sensor status, parking data, and query backlog.
                </p>

                {diagChecks.length === 0 && !diagRunning && (
                  <p className="text-sm text-slate-500 py-4 text-center">Click "Run Diagnostics" to start the system check.</p>
                )}

                {diagChecks.length > 0 && (
                  <div className="space-y-3">
                    {/* Summary bar */}
                    <div className="flex flex-wrap gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
                      {[
                        { label: 'OK',      color: '#16a34a', count: diagChecks.filter(c => c.status === 'ok').length },
                        { label: 'Warning', color: '#d97706', count: diagChecks.filter(c => c.status === 'warning').length },
                        { label: 'Error',   color: '#dc2626', count: diagChecks.filter(c => c.status === 'error').length },
                      ].map(({ label, color, count }) => (
                        <div key={label} className="flex items-center gap-1.5 text-sm">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                          <span className="font-medium" style={{ color: '#334155' }}>{count} {label}</span>
                        </div>
                      ))}
                    </div>

                    {/* Check rows */}
                    {diagChecks.map((check) => (
                      <div
                        key={check.name}
                        className="flex items-start gap-3 p-4 rounded-xl border"
                        style={{
                          backgroundColor: check.status === 'ok' ? 'rgba(34,197,94,0.05)' : check.status === 'warning' ? 'rgba(251,191,36,0.07)' : 'rgba(248,113,113,0.07)',
                          borderColor: check.status === 'ok' ? 'rgba(34,197,94,0.2)' : check.status === 'warning' ? 'rgba(251,191,36,0.25)' : 'rgba(248,113,113,0.25)',
                        }}
                      >
                        {check.status === 'ok' ? (
                          <CheckCircle2 className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#4ade80' }} />
                        ) : check.status === 'warning' ? (
                          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#fbbf24' }} />
                        ) : (
                          <XCircle className="w-5 h-5 flex-shrink-0 mt-0.5" style={{ color: '#f87171' }} />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold" style={{ color: '#0f172a' }}>{check.name}</p>
                          <p className="text-xs mt-0.5" style={{ color: '#475569' }}>{check.message}</p>
                        </div>
                        <span
                          className="flex-shrink-0 text-xs font-medium px-2 py-0.5 rounded-full uppercase"
                          style={{
                            backgroundColor: check.status === 'ok' ? 'rgba(34,197,94,0.15)' : check.status === 'warning' ? 'rgba(251,191,36,0.15)' : 'rgba(248,113,113,0.15)',
                            color: check.status === 'ok' ? '#4ade80' : check.status === 'warning' ? '#fbbf24' : '#f87171',
                          }}
                        >
                          {check.status}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Auto-fix actions */}
                {diagChecks.length > 0 && (
                  <div className="rounded-xl2 bg-slate-50 border border-slate-200 p-4 space-y-3">
                    <p className="text-sm font-semibold text-slate-700">Quick Actions</p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          clearPredictionLogs();
                          setPredictionLogs([]);
                          toast.success('AI logs cleared.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-medium hover:bg-slate-300 transition-colors"
                      >
                        Clear AI Logs
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setParkingSlots((prev) => prev.map((s) => ({ ...s, status: 'free' })));
                          logAction(user?.name ?? 'admin', user?.role ?? 'admin', 'diag_reset_parking', {});
                          toast.success('All parking slots reset to free (simulation).');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-medium hover:bg-slate-300 transition-colors"
                      >
                        Reset All Parking to Free
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          queries.filter((q) => q.status === 'Open').forEach((q) => handleQueryStatusChange(q.id, 'Resolved'));
                          toast.success('All open queries marked resolved.');
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-200 text-slate-800 text-xs font-medium hover:bg-slate-300 transition-colors"
                      >
                        Resolve All Open Queries
                      </button>
                    </div>
                    <p className="text-xs text-slate-400">All actions apply to in-memory data only (no database). Results reset on page refresh.</p>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
