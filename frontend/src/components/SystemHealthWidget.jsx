import { useState, useEffect, useCallback, useRef } from 'react';

const STATUS = {
  healthy: 'healthy',
  degraded: 'degraded',
  offline: 'offline',
};

const SYSTEMS = [
  { key: 'apiStatus', label: 'API Status', healthyLabel: 'Online' },
  { key: 'eventEngine', label: 'Event Engine', healthyLabel: 'Running' },
  { key: 'parkingSystem', label: 'Parking System', healthyLabel: 'Active' },
  { key: 'notificationSystem', label: 'Notification System', healthyLabel: 'Active' },
];

const INITIAL_STATE = {
  apiStatus: STATUS.healthy,
  eventEngine: STATUS.healthy,
  parkingSystem: STATUS.healthy,
  notificationSystem: STATUS.healthy,
};

const dotClass = (status) => {
  switch (status) {
    case STATUS.healthy: return 'bg-emerald-500';
    case STATUS.degraded: return 'bg-amber-500';
    case STATUS.offline: return 'bg-red-500';
    default: return 'bg-slate-500';
  }
};

const statusLabel = (status, healthyLabel) => {
  if (status === STATUS.healthy) return healthyLabel;
  if (status === STATUS.degraded) return 'Degraded';
  return 'Offline';
};

function SystemHealthWidget() {
  const [status, setStatus] = useState(INITIAL_STATE);

  const setSystemStatus = useCallback((key, value) => {
    setStatus((prev) => ({ ...prev, [key]: value }));
  }, []);

  const timeoutRef = useRef(null);

  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.3) return;
      const system = SYSTEMS[Math.floor(Math.random() * SYSTEMS.length)];
      setSystemStatus(system.key, STATUS.degraded);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => {
        setSystemStatus(system.key, STATUS.healthy);
        timeoutRef.current = null;
      }, 12000);
    }, 22000);
    return () => {
      clearInterval(interval);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [setSystemStatus]);

  return (
    <div className="rounded-xl2 bg-surfaceCard shadow-softCard px-4 py-3 min-w-[200px] transition-all duration-300">
      <p className="text-xs uppercase tracking-widest text-slate-500 mb-3">System Health</p>
      <ul className="space-y-2">
        {SYSTEMS.map(({ key, label, healthyLabel }) => (
          <li key={key} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2 min-w-0">
              <span
                className={`flex-shrink-0 w-2 h-2 rounded-full ${status[key] === STATUS.healthy ? 'bg-accent' : dotClass(status[key])}`}
                aria-hidden
              />
              <span className="text-sm text-slate-700 truncate">{label}</span>
            </span>
            <span className={`text-xs font-medium flex-shrink-0 ${
              status[key] === STATUS.healthy ? 'text-accent' :
              status[key] === STATUS.degraded ? 'text-amber-600' : 'text-red-500'
            }`}>
              {statusLabel(status[key], healthyLabel)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default SystemHealthWidget;
