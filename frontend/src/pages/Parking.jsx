import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import LoadingSpinner from '../components/LoadingSpinner';
import DataGrid, { StatusPill } from '../components/DataGrid';
import InfoCard from '../components/cards/InfoCard';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';
import { useActivity } from '../context/ActivityContext';
import { Navigate } from 'react-router-dom';
import { getParkingStatus, updateParkingSlot } from '../services/api';
import { getCongestionLevel, getBestParkingArea } from '../services/parkingIntelligence';
import { logAction } from '../system/auditLog';
import { useLiveParkingZones } from '../hooks/useLiveParkingZones';
import { useEsp32Sensors } from '../hooks/useEsp32Sensors';
import { LayoutGrid, CheckCircle2, XCircle } from 'lucide-react';

// Returns bar color class + readable badge styles for each congestion level
const congestionStyle = (score) => {
  if (score === 'High')   return { bar: '#ef4444', badgeBg: '#fef2f2', badgeText: '#dc2626', label: 'High' };
  if (score === 'Medium') return { bar: '#f59e0b', badgeBg: '#fffbeb', badgeText: '#d97706', label: 'Medium' };
  return                         { bar: '#22c55e', badgeBg: '#f0fdf4', badgeText: '#16a34a', label: 'Low' };
};

const sectionTransition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

const Parking = () => {
  const { user } = useUser();
  const { addNotification } = useNotification();
  const { addActivity } = useActivity();
  const [parkingSlots, setParkingSlots] = useState([]);
  const [filterArea, setFilterArea] = useState('all');
  const [loading, setLoading] = useState(true);
  const { zones, loading: zonesLoading, error: zonesError, lastUpdated } = useLiveParkingZones();
  const { slots: esp32Slots, loading: esp32Loading, error: esp32Error, lastUpdated: esp32Updated } = useEsp32Sensors();

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getParkingStatus();
        if (!cancelled) setParkingSlots(data);
      } catch {
        if (!cancelled) toast.error('Failed to load parking status.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  const canUpdateParking = user.role === 'staff';
  const areas = ['all', ...new Set(parkingSlots.map((s) => s.area))];
  const filteredSlots = filterArea === 'all' ? parkingSlots : parkingSlots.filter((s) => s.area === filterArea);

  const toggleSlotStatus = async (slotId) => {
    const slot = parkingSlots.find((s) => s.id === slotId);
    const newStatus = slot?.status === 'free' ? 'occupied' : 'free';
    try {
      const updated = await updateParkingSlot(slotId, newStatus, user.role);
      if (updated) {
        setParkingSlots((prev) => prev.map((s) => (s.id === slotId ? updated : s)));
        logAction(user.name ?? user.email, user.role, 'parking_change', { slotId, newStatus });
        toast.success(`Slot updated to ${newStatus}.`);
        addNotification('Parking Updated', `Slot set to ${newStatus}.`, 'success');
        addActivity('Parking Updated', `Slot set to ${newStatus}.`, 'parking');
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to update slot.');
    }
  };

  const stats = {
    total:    parkingSlots.length,
    free:     parkingSlots.filter((s) => s.status === 'free').length,
    occupied: parkingSlots.filter((s) => s.status === 'occupied').length,
  };

  const getRecommendedSlot = () => {
    const freeSlots = parkingSlots.filter((s) => s.status === 'free');
    if (!freeSlots.length) return null;
    return [...freeSlots].sort((a, b) =>
      b.areaPriority !== a.areaPriority ? b.areaPriority - a.areaPriority : a.distanceFromGate - b.distanceFromGate
    )[0];
  };

  const recommendedSlot  = getRecommendedSlot();
  const congestion       = getCongestionLevel(parkingSlots);
  const bestArea         = getBestParkingArea(parkingSlots);

  const congestionBadgeClass =
    congestion.status === 'High Congestion' ? 'bg-red-100 text-red-700' :
    congestion.status === 'Moderate'        ? 'bg-amber-100 text-amber-700' :
                                              'bg-green-100 text-green-700';

  if (loading) {
    return (
      <>
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-slate-100 mb-1">Parking Management</h2>
          <p className="text-slate-400 text-sm">View and manage parking slot availability across campus</p>
        </div>
        <LoadingSpinner />
      </>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page heading */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={sectionTransition}>
        <h2 className="text-2xl font-bold text-white tracking-wide font-display">Parking Management</h2>
        <p className="text-slate-400 text-sm mt-1">View and manage parking slot availability across campus</p>
      </motion.div>

      {/* ── Live Parking Zones (real backend, polls every 5s) ── */}
      <motion.div
        className="rounded-xl2 bg-white shadow-softCard p-5 sm:p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={sectionTransition}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500" />
            </span>
            <h3 className="text-sm font-semibold" style={{ color: '#0f172a' }}>Live Parking Zones</h3>
          </div>
          <span className="text-xs" style={{ color: '#94a3b8' }}>
            {zonesLoading && !lastUpdated ? 'Loading…' : lastUpdated ? `Updated ${lastUpdated.toLocaleTimeString()}` : ''}
          </span>
        </div>

        {zonesError ? (
          <p className="text-sm text-red-600 bg-red-50 rounded-lg px-4 py-3">Could not reach backend: {zonesError}</p>
        ) : zonesLoading && zones.length === 0 ? (
          <div className="flex items-center gap-2 text-sm" style={{ color: '#64748b' }}>
            <div className="h-4 w-4 rounded-full border-2 border-green-500 border-t-transparent animate-spin" />
            Fetching live data…
          </div>
        ) : zones.length === 0 ? (
          <p className="text-sm" style={{ color: '#64748b' }}>No zones returned from backend.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {zones.map((zone) => {
              const style = congestionStyle(zone.congestionScore);
              return (
                <div
                  key={zone.id}
                  className="rounded-xl p-4"
                  style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}
                >
                  {/* Zone name + badge */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <p className="text-sm font-semibold leading-tight" style={{ color: '#0f172a' }}>
                      {zone.name}
                    </p>
                    <span
                      className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-full"
                      style={{ backgroundColor: style.badgeBg, color: style.badgeText }}
                    >
                      {style.label}
                    </span>
                  </div>

                  {/* Progress bar */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1" style={{ color: '#64748b' }}>
                      <span>{zone.percentage}% full</span>
                      <span>{zone.available} free</span>
                    </div>
                    <div className="w-full rounded-full h-2" style={{ backgroundColor: '#e2e8f0' }}>
                      <div
                        className="h-2 rounded-full transition-all duration-700"
                        style={{ width: `${zone.percentage}%`, backgroundColor: style.bar }}
                      />
                    </div>
                  </div>

                  {/* Stats row */}
                  <div className="grid grid-cols-3 text-center">
                    <div>
                      <p className="text-xs" style={{ color: '#64748b' }}>Capacity</p>
                      <p className="text-sm font-bold" style={{ color: '#1e293b' }}>{zone.capacity}</p>
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#64748b' }}>Occupied</p>
                      <p className="text-sm font-bold" style={{ color: '#dc2626' }}>{zone.occupied}</p>
                    </div>
                    <div>
                      <p className="text-xs" style={{ color: '#64748b' }}>Available</p>
                      <p className="text-sm font-bold" style={{ color: '#16a34a' }}>{zone.available}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* ── ESP32 Live Sensor Data (polls every 3s) ── */}
      <motion.div
        className="rounded-xl2 bg-white shadow-softCard p-5 sm:p-6"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={sectionTransition}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-blue-500" />
            </span>
            <h3 className="text-sm font-semibold" style={{ color: '#0f172a' }}>Live Sensor Data</h3>
            <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ backgroundColor: '#eff6ff', color: '#2563eb' }}>
              ESP32
            </span>
          </div>
          <span className="text-xs" style={{ color: '#94a3b8' }}>
            {esp32Loading && !esp32Updated ? 'Connecting…' : esp32Updated ? `Updated ${esp32Updated.toLocaleTimeString()}` : ''}
          </span>
        </div>

        {esp32Error ? (
          <div className="rounded-lg px-4 py-3 text-sm" style={{ backgroundColor: '#fef2f2', border: '1px solid #fecaca', color: '#dc2626' }}>
            ESP32 not connected — {esp32Error}. Upload the sketch and keep the backend running.
          </div>
        ) : esp32Loading && esp32Slots.length === 0 ? (
          <div className="flex items-center gap-2 text-sm" style={{ color: '#64748b' }}>
            <div className="h-4 w-4 rounded-full border-2 border-blue-400 border-t-transparent animate-spin" />
            Waiting for sensor data…
          </div>
        ) : esp32Slots.length === 0 ? (
          <div className="rounded-lg p-5 text-center" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
            <p className="text-sm font-medium" style={{ color: '#475569' }}>No data received yet</p>
            <p className="text-xs mt-1" style={{ color: '#94a3b8' }}>ESP32 will push data here every 5 seconds once connected.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {esp32Slots.map((slot) => {
              const occupied    = Boolean(slot.occupied);
              const distDisplay = slot.distanceCm != null && slot.distanceCm < 999
                ? `${Number(slot.distanceCm).toFixed(1)} cm`
                : 'Out of range';

              const cardBg     = occupied ? '#fff5f5' : '#f0fdf4';
              const cardBorder = occupied ? '#fca5a5' : '#86efac';

              return (
                <div
                  key={`${slot.zoneId}-${slot.slotId}`}
                  className="rounded-xl p-4 transition-all duration-500"
                  style={{ backgroundColor: cardBg, border: `2px solid ${cardBorder}` }}
                >
                  {/* Status badge */}
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: occupied ? '#ef4444' : '#22c55e' }}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
                      {occupied ? 'OCCUPIED' : 'AVAILABLE'}
                    </span>
                    <span className="text-xs font-mono" style={{ color: '#64748b' }}>Slot {slot.slotId}</span>
                  </div>

                  {/* Sensor readings */}
                  <div className="space-y-2">
                    {[
                      { label: 'Zone',             value: slot.zoneId,    mono: true,  color: '#1e293b' },
                      { label: 'Distance (HC-SR04)', value: distDisplay,   mono: true,  color: occupied ? '#dc2626' : '#15803d' },
                      { label: 'IR Sensor',         value: slot.irTriggered ? 'Triggered' : 'Clear', mono: false, color: slot.irTriggered ? '#dc2626' : '#475569' },
                      { label: 'Last seen',         value: slot.receivedAt ? new Date(slot.receivedAt).toLocaleTimeString() : '—', mono: true, color: '#64748b' },
                    ].map(({ label, value, mono, color }) => (
                      <div key={label} className="flex justify-between items-center text-xs">
                        <span style={{ color: '#64748b' }}>{label}</span>
                        <span className={mono ? 'font-mono' : ''} style={{ fontWeight: 600, color }}>{value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* ── Slot statistics + management ── */}
      {parkingSlots.length === 0 ? (
        <motion.div
          className="rounded-xl2 bg-white shadow-softCard p-6 text-center"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={sectionTransition}
        >
          <p style={{ color: '#64748b' }}>No parking slots available</p>
        </motion.div>
      ) : (
        <motion.div
          className="space-y-4"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={sectionTransition}
        >
          {/* Stats bar */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <InfoCard
              variant="stat"
              title="Total Slots"
              value={stats.total}
              icon={LayoutGrid}
              accentColor="#3b82f6"
            />
            <InfoCard
              variant="stat"
              title="Available"
              value={stats.free}
              icon={CheckCircle2}
              accentColor="#22c55e"
            />
            <InfoCard
              variant="stat"
              title="Occupied"
              value={stats.occupied}
              icon={XCircle}
              accentColor="#ef4444"
            />
          </div>

          {/* Congestion + best area */}
          <div className="rounded-xl2 bg-white shadow-softCard p-5">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium" style={{ color: '#64748b' }}>Congestion</span>
                <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${congestionBadgeClass}`}>
                  {congestion.status}
                </span>
                <span className="text-sm" style={{ color: '#64748b' }}>
                  ({Math.round(congestion.availabilityPercent)}% available)
                </span>
              </div>
              {bestArea && (
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium" style={{ color: '#64748b' }}>Best area</span>
                  <span className="text-sm font-semibold" style={{ color: '#0f172a' }}>{bestArea.areaName}</span>
                  <span className="text-sm font-medium" style={{ color: '#16a34a' }}>
                    ({bestArea.availabilityPercent}% free)
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Recommended slot */}
          <div className="rounded-xl2 bg-white shadow-softCard p-5">
            <h3 className="text-base font-semibold mb-1" style={{ color: '#0f172a' }}>Recommended slot</h3>
            <p className="text-xs mb-4" style={{ color: '#94a3b8' }}>
              Based on area priority and distance from the main gate.
            </p>
            {recommendedSlot ? (
              <div className="flex flex-wrap gap-6">
                {[
                  { label: 'Slot ID',           value: recommendedSlot.slotId },
                  { label: 'Area',              value: recommendedSlot.areaName },
                  { label: 'Vehicle',           value: recommendedSlot.vehicleType },
                  { label: 'Distance from gate', value: `${recommendedSlot.distanceFromGate} m` },
                  { label: 'Priority',          value: recommendedSlot.areaPriority },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <p className="text-xs" style={{ color: '#94a3b8' }}>{label}</p>
                    <p className="text-sm font-semibold mt-0.5" style={{ color: '#1e293b' }}>{value}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm font-medium" style={{ color: '#d97706' }}>No free slots available at the moment.</p>
            )}
          </div>

          {/* Area filter */}
          <div className="rounded-xl2 bg-white shadow-softCard p-5">
            <p className="text-sm font-medium mb-3" style={{ color: '#475569' }}>Filter by Area</p>
            <div className="flex gap-2 flex-wrap">
              {areas.map((area) => (
                <button
                  key={area}
                  onClick={() => setFilterArea(area)}
                  className="px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-200"
                  style={
                    filterArea === area
                      ? { backgroundColor: '#62D84E', color: '#0B1220' }
                      : { backgroundColor: '#f1f5f9', color: '#475569' }
                  }
                >
                  {area === 'all' ? 'All Areas' : area}
                </button>
              ))}
            </div>
          </div>

          {/* Slot data grid */}
          <div className="rounded-xl2 bg-white shadow-softCard p-5">
            <DataGrid
              columns={[
                { key: 'id', label: 'Slot', render: (_, row) => row.slotId || row.id },
                { key: 'area', label: 'Area' },
                { key: 'status', label: 'Status', render: (status) => <StatusPill status={status} variant="auto" /> },
              ]}
              data={filteredSlots}
              keyExtractor={(row) => row.id}
              onRowClick={canUpdateParking ? (row) => toggleSlotStatus(row.id) : undefined}
            />
            {canUpdateParking && filteredSlots.length > 0 && (
              <p className="text-xs mt-3" style={{ color: '#94a3b8' }}>
                Click a row to toggle slot status (campus staff only).
              </p>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
};

export default Parking;
