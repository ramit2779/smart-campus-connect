import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import LoadingSpinner from '../components/LoadingSpinner';
import FormField from '../components/ui/FormField';
import Input from '../components/ui/Input';
import Select from '../components/ui/Select';
import { useUser } from '../context/UserContext';
import { useNotification } from '../context/NotificationContext';
import { useActivity } from '../context/ActivityContext';
import { Navigate } from 'react-router-dom';
import { getAnnouncements, createAnnouncement } from '../services/api';
import { CATEGORIES, ALL_CATEGORIES } from '../data/announcementsData';
import { Bell, Megaphone, CheckCircle2, PlusCircle } from 'lucide-react';

const getCategoriesForRole = (role) => {
  if (role === 'teaching-staff') return [CATEGORIES.ACADEMIC, CATEGORIES.CLUB];
  if (role === 'staff') return [CATEGORIES.MAINTENANCE];
  return [];
};

const getPostedByLabel = (role) => {
  switch (role) {
    case 'student': return 'Student';
    case 'teaching-staff': return 'Teaching Staff';
    case 'staff': return 'Campus Staff';
    default: return 'User';
  }
};

const formatDate = (isoString) =>
  new Date(isoString).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });

const CATEGORY_STYLES = {
  [CATEGORIES.CLUB]:        { bg: 'bg-accent/12 text-accent border-accent/20',              dot: 'bg-accent' },
  [CATEGORIES.ACADEMIC]:    { bg: 'bg-amber-500/12 text-amber-600 border-amber-500/20',     dot: 'bg-amber-500' },
  [CATEGORIES.MAINTENANCE]: { bg: 'bg-orange-500/12 text-orange-600 border-orange-500/20',  dot: 'bg-orange-500' },
};
const defaultStyle = { bg: 'bg-slate-100 text-slate-500 border-slate-200', dot: 'bg-slate-400' };

const getCatStyle = (cat) => CATEGORY_STYLES[cat] ?? defaultStyle;

const fadeUp = { initial: { opacity: 0, y: 10 }, animate: { opacity: 1, y: 0 } };
const transition = { duration: 0.3, ease: [0, 0, 0.2, 1] };

const TITLE_MAX = 120;
const DESC_MAX  = 1000;

const textareaCls = (hasError) => `
  w-full px-3.5 py-2.5 bg-slate-50 rounded-xl text-slate-900 text-sm
  placeholder-slate-400 focus:outline-none focus:ring-2 transition-all duration-200 resize-y border
  ${hasError
    ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400'
    : 'border-slate-200 focus:ring-accent/40 focus:border-accent'}
`.trim().replace(/\s+/g, ' ');

// ── Announcement card ─────────────────────────────────────────────────────────
function AnnouncementCard({ item, index }) {
  const { bg, dot } = getCatStyle(item.category);
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...transition, delay: index * 0.04 }}
      className="flex gap-4 p-4 sm:p-5 rounded-xl bg-surfaceCard border border-slate-200 shadow-softCard hover:shadow-md hover:-translate-y-0.5 transition-all duration-300"
    >
      {/* Icon */}
      <div className="flex-shrink-0 mt-0.5">
        <div className="w-9 h-9 rounded-xl bg-slate-100 flex items-center justify-center">
          <Megaphone className="w-4 h-4 text-slate-500" />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex flex-wrap items-center gap-2 mb-1.5">
          <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold border ${bg}`}>
            <span className={`w-1.5 h-1.5 rounded-full ${dot}`} aria-hidden />
            {item.category}
          </span>
        </div>
        <h3 className="text-sm font-bold text-slate-900 leading-snug mb-1">{item.title}</h3>
        {item.description && (
          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2 mb-2">{item.description}</p>
        )}
        <p className="text-xs text-slate-400">
          {item.postedBy} · {formatDate(item.date)}
        </p>
      </div>
    </motion.div>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────
const Announcements = () => {
  const { user } = useUser();
  const { addNotification } = useNotification();
  const { addActivity } = useActivity();
  const [announcements, setAnnouncements] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(() => {
    const allowed = getCategoriesForRole(user?.role);
    return allowed.length === 1 ? allowed[0] : '';
  });
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const data = await getAnnouncements();
        if (!cancelled) setAnnouncements(data);
      } catch {
        if (!cancelled) toast.error('Failed to load announcements.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, []);

  if (!user) return <Navigate to="/login" replace />;

  const canCreate = user.role === 'teaching-staff' || user.role === 'staff';
  const allowedCategories = getCategoriesForRole(user.role);

  const filteredList = filterCategory === 'all'
    ? announcements
    : announcements.filter((a) => a.category === filterCategory);
  const sortedList = [...filteredList].sort((a, b) => new Date(b.date) - new Date(a.date));

  const validate = () => {
    const errs = {};
    if (!title.trim()) errs.title = 'Title is required.';
    else if (title.trim().length < 3) errs.title = 'Title must be at least 3 characters.';
    else if (title.trim().length > TITLE_MAX) errs.title = `Title must be under ${TITLE_MAX} characters.`;
    if (!description.trim()) errs.description = 'Description is required.';
    else if (description.trim().length < 10) errs.description = 'Please write a longer description (min 10 chars).';
    else if (description.trim().length > DESC_MAX) errs.description = `Description must be under ${DESC_MAX} characters.`;
    if (!category) errs.category = 'Please select a category.';
    return errs;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setSubmitting(true);
    try {
      const newAnnouncement = await createAnnouncement({
        title: title.trim(),
        description: description.trim(),
        category,
        postedByRole: user.role,
        postedBy: getPostedByLabel(user.role),
      });
      setAnnouncements((prev) => [newAnnouncement, ...prev]);
      setTitle('');
      setDescription('');
      setCategory(allowedCategories[0] ?? '');
      setSubmitSuccess(true);
      setShowForm(false);
      toast.success('Announcement posted successfully.');
      addNotification('Announcement Posted', 'Your announcement has been published.', 'success');
      addActivity(title.trim(), description.trim().slice(0, 80) || 'New announcement published.', 'announcement');
    } catch (err) {
      toast.error(err?.message || 'Failed to post announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <>
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-1">Announcements</h1>
          <p className="text-slate-400 text-sm">Campus-wide notices and bulletins.</p>
        </div>
        <LoadingSpinner />
      </>
    );
  }

  return (
    <>
      {/* Header */}
      <motion.div {...fadeUp} transition={transition} className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white font-display mb-1">
            Announcements
          </h1>
          <p className="text-slate-400 text-sm">
            Campus-wide notices and bulletins. All roles can view{canCreate ? '; you can also create' : ''}.
          </p>
        </div>
        {canCreate && !showForm && (
          <button
            type="button"
            onClick={() => { setShowForm(true); setSubmitSuccess(false); }}
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-accent text-bg text-sm font-bold rounded-xl hover:opacity-90 active:scale-[0.97] transition-all duration-200 flex-shrink-0"
          >
            <PlusCircle className="w-4 h-4" />
            New Announcement
          </button>
        )}
      </motion.div>

      <div className="space-y-5">
        {/* Create form */}
        {canCreate && showForm && (
          <motion.div {...fadeUp} transition={transition} className="rounded-2xl bg-surfaceCard border border-slate-200 shadow-softCard p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-base font-bold text-slate-900">Create Announcement</h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="text-xs text-slate-400 hover:text-slate-600 transition-colors px-2 py-1 rounded-lg hover:bg-slate-100"
              >
                Cancel
              </button>
            </div>
            <form onSubmit={handleSubmit} noValidate className="space-y-4 max-w-xl">
              <FormField
                label="Title"
                htmlFor="ann-title"
                required
                error={errors.title}
                hint={title.trim() ? `${title.trim().length}/${TITLE_MAX}` : undefined}
              >
                <Input
                  id="ann-title"
                  type="text"
                  value={title}
                  onChange={(e) => { setTitle(e.target.value); setErrors((p) => ({ ...p, title: '' })); }}
                  placeholder="Announcement title"
                  error={!!errors.title}
                  maxLength={TITLE_MAX}
                />
              </FormField>

              <FormField
                label="Description"
                htmlFor="ann-desc"
                required
                error={errors.description}
                hint={description.trim() ? `${description.trim().length}/${DESC_MAX}` : undefined}
              >
                <textarea
                  id="ann-desc"
                  value={description}
                  onChange={(e) => { setDescription(e.target.value); setErrors((p) => ({ ...p, description: '' })); }}
                  rows={4}
                  className={textareaCls(!!errors.description)}
                  placeholder="Full announcement text"
                  maxLength={DESC_MAX}
                />
              </FormField>

              <FormField
                label="Category"
                htmlFor="ann-category"
                required
                error={errors.category}
                hint={`Your role can post: ${allowedCategories.join(', ')}`}
              >
                <Select
                  id="ann-category"
                  value={category}
                  onChange={(e) => { setCategory(e.target.value); setErrors((p) => ({ ...p, category: '' })); }}
                  placeholder="Select a category"
                  error={!!errors.category}
                >
                  {allowedCategories.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </Select>
              </FormField>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 bg-accent text-bg font-bold text-sm rounded-xl hover:opacity-90 active:scale-[0.97] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
                >
                  {submitting ? (
                    <span className="flex items-center gap-2">
                      <span className="w-4 h-4 border-2 border-bg/40 border-t-bg rounded-full animate-spin" />
                      Publishing…
                    </span>
                  ) : 'Publish'}
                </button>
                <button
                  type="button"
                  onClick={() => { setShowForm(false); setErrors({}); }}
                  className="px-5 py-2.5 text-slate-600 text-sm font-medium rounded-xl hover:bg-slate-100 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </motion.div>
        )}

        {/* Success banner */}
        {submitSuccess && (
          <motion.div
            initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 px-5 py-3.5 rounded-xl bg-accent/10 border border-accent/25 text-accent text-sm font-semibold"
          >
            <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            Announcement published successfully. It appears in the list below.
          </motion.div>
        )}

        {/* Filter chips */}
        <motion.div {...fadeUp} transition={{ ...transition, delay: 0.04 }}>
          <p className="text-xs font-bold uppercase tracking-widest text-slate-500 mb-3">Filter by category</p>
          <div className="flex flex-wrap gap-2">
            {['all', ...ALL_CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all duration-200 border ${
                  filterCategory === cat
                    ? 'bg-accent text-bg border-accent shadow-sm'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50 hover:border-slate-300'
                }`}
              >
                {cat === 'all' ? 'All' : cat}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Bulletin list */}
        <motion.div {...fadeUp} transition={{ ...transition, delay: 0.08 }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-slate-500 flex items-center gap-2">
              <Bell className="w-3.5 h-3.5" />
              Bulletin
            </h2>
            <span className="text-xs text-slate-400">{sortedList.length} notice{sortedList.length !== 1 ? 's' : ''}</span>
          </div>

          {sortedList.length === 0 ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-slate-200">
              <Bell className="w-12 h-12 text-slate-300" />
              <p className="text-sm text-slate-500 font-medium">No announcements found</p>
              <p className="text-xs text-slate-400">
                {filterCategory !== 'all' ? 'Try selecting a different category filter.' : 'Check back later for campus updates.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {sortedList.map((item, i) => (
                <AnnouncementCard key={item.id} item={item} index={i} />
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
};

export default Announcements;
