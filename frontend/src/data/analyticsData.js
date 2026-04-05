/**
 * Simulated analytics data for Analytics Dashboard (frontend-only).
 * Metrics are computed from these arrays; no backend. Used for demo/visual insights.
 */
export const analyticsParking = [
  { status: 'free' }, { status: 'occupied' }, { status: 'free' }, { status: 'occupied' },
  { status: 'occupied' }, { status: 'free' }, { status: 'free' }, { status: 'occupied' },
  { status: 'free' }, { status: 'free' }, { status: 'occupied' }, { status: 'free' },
];

export const analyticsQueries = [
  { status: 'Open' }, { status: 'In Progress' }, { status: 'Resolved' }, { status: 'Open' },
  { status: 'Resolved' }, { status: 'In Progress' }, { status: 'Resolved' }, { status: 'Open' },
];

export const roleDistribution = [
  { role: 'Students', count: 65, color: 'bg-accent' },
  { role: 'Teaching Staff', count: 25, color: 'bg-amber-500' },
  { role: 'Campus Staff', count: 10, color: 'bg-emerald-500' },
];
