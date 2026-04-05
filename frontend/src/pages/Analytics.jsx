import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useUser } from '../context/UserContext';
import { Navigate } from 'react-router-dom';
import {
  BarChart,
  Bar,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import {
  analyticsParking,
  analyticsQueries,
  roleDistribution,
} from '../data/analyticsData';

/**
 * Minimal bar visualization for a single metric.
 */
const MiniBar = ({ value, max = 20 }) => {
  const fillPct = max ? (value / max) * 100 : 0;
  return (
    <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
      <div
        className="h-full rounded-full bg-accent transition-all duration-300"
        style={{ width: `${Math.min(fillPct, 100)}%` }}
      />
    </div>
  );
};

/**
 * Minimal progress bar (no Recharts - simpler).
 */
const MiniProgress = ({ value, total, height = 6 }) => {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
      <div
        className="h-full rounded-full bg-accent transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  );
};

/**
 * Small multi-bar chart for distributions.
 */
const MiniBarChart = ({ data, dataKey = 'value', nameKey = 'name', maxHeight = 60 }) => {
  const maxVal = Math.max(...data.map((d) => d[dataKey]), 1);
  return (
    <ResponsiveContainer width="100%" height={maxHeight}>
      <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
        <XAxis dataKey={nameKey} hide />
        <YAxis hide domain={[0, maxVal * 1.1]} />
        <Tooltip
          contentStyle={{
            backgroundColor: 'rgba(15, 23, 42, 0.95)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
            borderRadius: '0.5rem',
            fontSize: '0.75rem',
          }}
          formatter={(v) => [v, '']}
        />
        <Bar dataKey={dataKey} radius={[2, 2, 0, 0]} maxBarSize={24}>
          {data.map((_, i) => (
            <Cell key={i} fill="#62D84E" />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

/**
 * Analytics: metrics derived from mock data. Each metric is a card with minimal visualization.
 */
const Analytics = () => {
  const { user } = useUser();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(timer);
  }, []);

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const totalParking = analyticsParking.length;
  const availableParking = analyticsParking.filter((s) => s.status === 'free').length;
  const occupiedParking = totalParking - availableParking;
  const occupiedPct = totalParking ? Math.round((occupiedParking / totalParking) * 100) : 0;
  const availablePct = totalParking ? Math.round((availableParking / totalParking) * 100) : 0;

  const totalQueries = analyticsQueries.length;
  const openQueries = analyticsQueries.filter((q) => q.status === 'Open').length;
  const inProgressQueries = analyticsQueries.filter((q) => q.status === 'In Progress').length;
  const resolvedQueries = analyticsQueries.filter((q) => q.status === 'Resolved').length;

  const roleTotal = roleDistribution.reduce((sum, r) => sum + r.count, 0);
  const hasNoData = totalParking === 0 && totalQueries === 0 && roleDistribution.length === 0;

  const queryStatusData = [
    { name: 'Open', value: openQueries },
    { name: 'In Progress', value: inProgressQueries },
    { name: 'Resolved', value: resolvedQueries },
  ];
  const roleData = roleDistribution.map((r) => ({
    name: r.role,
    value: r.count,
  }));

  if (loading) {
    return (
      <>
        <div className="space-y-8">
          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">Analytics Dashboard</h2>
            <p className="text-sm text-slate-400">Visual and statistical insights (simulated data).</p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard animate-pulse">
                <div className="h-4 w-32 rounded bg-slate-700/50 mb-2" />
                <div className="h-8 w-20 rounded bg-slate-700/50" />
                <div className="h-1.5 w-full rounded-full bg-slate-700/50 mt-4" />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  if (hasNoData) {
    return (
      <>
        <div className="mb-6">
          <h2 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">Analytics Dashboard</h2>
          <p className="text-sm text-slate-400">Visual and statistical insights (simulated data).</p>
        </div>
        <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard text-center">
          <p className="text-sm text-slate-700">No analytics data available.</p>
        </div>
      </>
    );
  }

  const sectionTransition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

  return (
    <>
      <div className="space-y-8">
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          <h2 className="text-2xl font-semibold tracking-tight text-slate-100 mb-2">Analytics Dashboard</h2>
          <p className="text-sm text-slate-400">
            Visual and statistical insights (simulated data). View only for all roles.
          </p>
        </motion.div>

        <motion.div
          className="grid grid-cols-1 lg:grid-cols-2 gap-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={sectionTransition}
        >
          {/* Total Parking Slots */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard">
            <p className="text-sm text-slate-500">Total Parking Slots</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">{totalParking}</p>
            <MiniBar value={totalParking} max={20} />
          </div>

          {/* Available Parking Slots */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard">
            <p className="text-sm text-slate-500">Available Parking Slots</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">{availableParking}</p>
            <MiniProgress value={availableParking} total={totalParking} />
          </div>

          {/* Total Queries Raised */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard">
            <p className="text-sm text-slate-500">Total Queries Raised</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">{totalQueries}</p>
            <MiniBar value={totalQueries} max={15} />
          </div>

          {/* Resolved Queries */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard">
            <p className="text-sm text-slate-500">Resolved Queries</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">{resolvedQueries}</p>
            <MiniProgress value={resolvedQueries} total={totalQueries} />
          </div>

          {/* Parking Utilization */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard">
            <p className="text-sm text-slate-500">Parking Utilization</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">
              {occupiedPct}% occupied · {availablePct}% available
            </p>
            <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden flex">
              <div
                className="h-full bg-accent transition-all duration-300 rounded-l-full"
                style={{ width: `${occupiedPct}%` }}
              />
              <div
                className="h-full bg-slate-200 transition-all duration-300 rounded-r-full"
                style={{ width: `${availablePct}%` }}
              />
            </div>
          </div>

          {/* Query Status Distribution */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard">
            <p className="text-sm text-slate-500">Query Status Distribution</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">
              Open {openQueries} · In progress {inProgressQueries} · Resolved {resolvedQueries}
            </p>
            <div className="mt-3">
              <MiniBarChart data={queryStatusData} dataKey="value" nameKey="name" />
            </div>
          </div>

          {/* Role Distribution */}
          <div className="rounded-xl2 bg-surfaceCard p-6 shadow-softCard lg:col-span-2">
            <p className="text-sm text-slate-500">User Role Distribution (Simulated)</p>
            <p className="text-xl font-semibold text-slate-900 mt-1">
              {roleDistribution.map((r) => `${r.role} ${r.count}%`).join(' · ')}
            </p>
            <div className="mt-3">
              <MiniBarChart data={roleData} dataKey="value" nameKey="name" maxHeight={80} />
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default Analytics;
