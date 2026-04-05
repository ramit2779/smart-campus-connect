import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import LoadingSpinner from '../components/LoadingSpinner';
import FormField from '../components/ui/FormField';
import Input from '../components/ui/Input';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';
import { useActivity } from '../context/ActivityContext';
import { Navigate } from 'react-router-dom';
import { getQueries, createQuery, updateQueryStatus } from '../services/api';
import { suggestPriority } from '../utils/queryIntelligence';
import { logAction } from '../system/auditLog';
import { MessageSquare, CheckCircle2, Clock, AlertCircle, Sparkles } from 'lucide-react';

const PRIORITY_OPTIONS = ['Low', 'Medium', 'High'];

const TITLE_MAX = 100;
const DESC_MAX  = 1000;

const PRIORITY_STYLE = {
  High:   { bg: 'bg-red-50 border-red-200',    text: 'text-red-600',    badge: 'bg-red-500/12 text-red-600 border-red-500/20' },
  Medium: { bg: 'bg-amber-50 border-amber-200', text: 'text-amber-600', badge: 'bg-amber-500/12 text-amber-600 border-amber-500/20' },
  Low:    { bg: 'bg-slate-50 border-slate-200', text: 'text-slate-600',  badge: 'bg-slate-100 text-slate-500 border-slate-200' },
};

const STATUS_STYLE = {
  Resolved:    { icon: CheckCircle2, color: 'text-accent', bg: 'bg-accent/12 border-accent/20', label: 'Resolved' },
  'In Progress': { icon: Clock,       color: 'text-amber-500', bg: 'bg-amber-500/12 border-amber-500/20', label: 'In Progress' },
  Open:        { icon: AlertCircle,  color: 'text-slate-500', bg: 'bg-slate-100 border-slate-200', label: 'Open' },
};

const fadeUp = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };
const transition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

const textareaCls = (hasError) => `
  w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-slate-900 text-sm
  placeholder-slate-400 focus:outline-none focus:ring-2 transition-all duration-200 resize-y border
  ${hasError
    ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400'
    : 'border-slate-200 focus:ring-accent/40 focus:border-accent'}
`.trim().replace(/\s+/g, ' ');

// ── Query card ─────────────────────────────────────────────────────────────────
function QueryCard({ query, isCampusStaff, onStatusChange, index }) {
  const priority = query.priority ?? 'Low';
  const status = query.status ?? 'Open';
  const pStyle = PRIORITY_STYLE[priority] ?? PRIORITY_STYLE.Low;
  const sStyle = STATUS_STYLE[status] ?? STATUS_STYLE.Open;
  const StatusIcon = sStyle.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...transition, delay: index * 0.04 }}
      className="rounded-xl bg-surfaceCard border border-slate-200 shadow-softCard p-5 hover:shadow-md transition-all duration-300"
    >
      {/* Top row */}
      <div className="flex flex-wrap items-start justify-between gap-2 mb-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-bold border ${pStyle.badge}`}>
            {priority}
          </span>
          <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${sStyle.bg} ${sStyle.color}`}>
            <StatusIcon className="w-3 h-3" />
            {sStyle.label}
          </span>
        </div>
        <span className="text-xs text-slate-400">#{query.id?.toString().slice(-6)}</span>
      </div>

      <h3 className="text-sm font-bold text-slate-900 mb-1.5 leading-snug">{query.title}</h3>
      {query.description && (
        <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">{query.description}</p>
      )}

      {/* Staff status changer */}
      {isCampusStaff && (
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
          <label className="text-xs text-slate-500 font-medium flex-shrink-0">Update status:</label>
          <select
            value={query.status}
            onChange={(e) => { e.stopPropagation(); onStatusChange(query.id, e.target.value); }}
            onClick={(e) => e.stopPropagation()}
            className="text-xs rounded-lg border border-slate-200 bg-slate-50 text-slate-700 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-accent/50 transition-all duration-200"
          >
            <option value="Open">Open</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>
      )}
    </motion.div>
  );
}

// ── Page ───────────────────────────────────────────────────────────────────────
const RaiseQuery = () => {
  const { user } = useUser();
  const { addNotification } = useNotification();
  const { addActivity } = useActivity();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priorityOverride, setPriorityOverride] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [queries, setQueries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const suggested = suggestPriority(description);
  const selectedPriority = priorityOverride ?? suggested.priority;

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getQueries();
        if (!cancelled) setQueries(data);
      } catch {
        if (!cancelled) toast.error('Failed to load queries.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  const isCampusStaff = user.role === 'staff';

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Title is required.';
    else if (title.trim().length < 5) errs.title = 'Title must be at least 5 characters.';
    else if (title.trim().length > TITLE_MAX) errs.title = `Title must be under ${TITLE_MAX} characters.`;
    if (!description.trim()) errs.description = 'Description is required.';
    else if (description.trim().length < 10) errs.description = 'Please describe your query in more detail (min 10 chars).';
    else if (description.trim().length > DESC_MAX) errs.description = `Description must be under ${DESC_MAX} characters.`;
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      const priority = priorityOverride ?? suggested.priority;
      const newQuery = await createQuery({ title, description, priority });
      setQueries((prev) => [...prev, newQuery]);
      setSubmitted(true);
      setTitle('');
      setDescription('');
      setPriorityOverride(null);
      logAction(user.name ?? user.email, user.role, 'query_submit', { queryId: newQuery.id, title: newQuery.title, priority: newQuery.priority });
      toast.success('Query submitted successfully.');
      addNotification('Query Submitted', 'Your issue has been recorded.', 'success');
      addActivity('Query Submitted', description?.slice(0, 80) || 'A new query was raised.', 'query');
    } catch (err) {
      toast.error(err?.message || 'Failed to submit query.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const updated = await updateQueryStatus(id, newStatus, user.role);
      if (updated) {
        setQueries((prev) => prev.map((q) => (q.id === id ? updated : q)));
        logAction(user.name ?? user.email, user.role, 'query_status_update', { queryId: id, status: newStatus });
      }
    } catch (err) {
      toast.error(err?.message || 'Failed to update status.');
    }
  };

  if (loading) {
    return (
      <>
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-1">Raise Query</h1>
          <p className="text-slate-400 text-sm">Submit queries and get support from campus staff.</p>
        </div>
        <LoadingSpinner />
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <motion.div {...fadeUp} transition={transition} className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-1">Raise Query</h1>
        <p className="text-slate-400 text-sm">Submit queries and get support from campus staff.</p>
      </motion.div>

      <div className="space-y-6">
        {/* ── Form / Success ── */}
        {submitted ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center gap-4 rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard py-12 px-6 text-center max-w-md"
          >
            <div className="w-14 h-14 rounded-2xl bg-accent/12 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-accent" />
            </div>
            <div>
              <p className="text-base font-bold text-slate-900 mb-1">Query submitted!</p>
              <p className="text-sm text-slate-500">Your query has been recorded. Staff response is simulated in this demo.</p>
            </div>
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="px-5 py-2.5 bg-accent text-bg font-bold text-sm rounded-xl hover:opacity-90 transition-all duration-200"
            >
              Submit another
            </button>
          </motion.div>
        ) : (
          <motion.div {...fadeUp} transition={{ ...transition, delay: 0.04 }} className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6 max-w-xl">
            <h2 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-accent" />
              Submit a Query
            </h2>
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              <FormField
                label="Query Title"
                htmlFor="query-title"
                required
                error={errors.title}
                hint={title.trim() ? `${title.trim().length}/${TITLE_MAX}` : undefined}
              >
                <Input
                  id="query-title"
                  type="text"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
                  placeholder="Brief title for your query"
                  error={!!errors.title}
                  aria-describedby={errors.title ? 'query-title-error' : undefined}
                  maxLength={TITLE_MAX}
                />
              </FormField>

              <FormField
                label="Description"
                htmlFor="query-description"
                required
                error={errors.description}
                hint={description.trim() ? `${description.trim().length}/${DESC_MAX}` : undefined}
              >
                <textarea
                  id="query-description"
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: '' })); }}
                  rows={4}
                  className={textareaCls(!!errors.description)}
                  placeholder="Describe your query in detail — the more context, the faster staff can help"
                  maxLength={DESC_MAX}
                />
              </FormField>

              {/* Priority */}
              <div className="space-y-2">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">Priority</p>
                <div className="flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-accent" />
                  <span className="text-xs text-slate-500">
                    AI suggests: <strong className="text-slate-700">{suggested.priority}</strong>
                    {priorityOverride && <span className="text-slate-400"> (overridden)</span>}
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {PRIORITY_OPTIONS.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriorityOverride(p === suggested.priority && !priorityOverride ? null : p)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all duration-200 active:scale-[0.97] ${
                        selectedPriority === p
                          ? 'bg-accent text-bg border-accent shadow-sm'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting || (!title.trim() && !description.trim())}
                className="w-full sm:w-auto px-6 py-2.5 bg-accent text-bg font-bold text-sm rounded-xl hover:opacity-90 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              >
                {submitting ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-bg/40 border-t-bg rounded-full animate-spin" />
                    Submitting…
                  </span>
                ) : 'Submit Query'}
              </button>
            </form>
          </motion.div>
        )}

        {/* ── Query list ── */}
        <motion.div {...fadeUp} transition={{ ...transition, delay: 0.08 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <MessageSquare className="w-3.5 h-3.5" />
              {isCampusStaff ? 'All Queries' : 'Your Queries'}
            </h2>
            <span className="text-xs text-slate-400">{queries.length} total</span>
          </div>

          {queries.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200">
              <MessageSquare className="w-12 h-12 text-slate-300" />
              <p className="text-sm text-slate-500 font-medium">No queries yet</p>
              <p className="text-xs text-slate-400">Submit a query above to get campus support.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {queries.map((query, i) => (
                <QueryCard
                  key={query.id}
                  query={query}
                  isCampusStaff={isCampusStaff}
                  onStatusChange={handleStatusChange}
                  index={i}
                />
              ))}
            </div>
          )}

          {queries.length > 0 && (
            <p className="text-xs text-slate-400 mt-3 text-center">
              Showing all submitted queries · persisted on server
            </p>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default RaiseQuery;
