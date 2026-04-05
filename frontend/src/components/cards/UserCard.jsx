/**
 * UserCard — Reusable card for a student, faculty member, or teammate.
 *
 * Props:
 *   user              {object}   — { id, name, department?, email?, phone?,
 *                                    designation?, campus?, faculty_type?,
 *                                    specialization?, skills?[] }
 *   matchingSkills    {string[]} — skills that overlap with the searcher (optional)
 *   matchScore        {number}   — 0-100 % match score (optional)
 *   allSkills         {string[]} — full skill list (optional — shown as secondary row)
 *   onConnect         {function} — "Connect" action (optional)
 *   onEmail           {function} — "Email" action (optional)
 *   variant           {'teammate'|'faculty'|'default'} — adjusts layout/content shown
 *   compact           {boolean}  — tighter padding
 *   className         {string}
 */

import { motion } from 'framer-motion';
import { Mail, Phone, BookOpen, ArrowRight, UserPlus, Building2 } from 'lucide-react';

// ── Avatar colour palette — deterministic from name ───────────────────────────
const AVATAR_PALETTES = [
  { bg: '#62D84E18', text: '#2D8A20', ring: '#62D84E33' },
  { bg: '#3b82f618', text: '#1d4ed8', ring: '#3b82f633' },
  { bg: '#f59e0b18', text: '#b45309', ring: '#f59e0b33' },
  { bg: '#8b5cf618', text: '#6d28d9', ring: '#8b5cf633' },
  { bg: '#ef444418', text: '#b91c1c', ring: '#ef444433' },
  { bg: '#06b6d418', text: '#0e7490', ring: '#06b6d433' },
];

function avatarPalette(name = '') {
  const idx = name.charCodeAt(0) % AVATAR_PALETTES.length;
  return AVATAR_PALETTES[idx];
}

function initials(name = '') {
  return name.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase() || '?';
}

// ── Designation badge colour ──────────────────────────────────────────────────
function designationStyle(designation = '') {
  const d = designation.toLowerCase();
  if (d.includes('head'))       return { bg: '#fef3c7', text: '#92400e' };
  if (d.includes('professor'))  return { bg: '#eff6ff', text: '#1d4ed8' };
  if (d.includes('lecturer'))   return { bg: '#f0fdf4', text: '#166534' };
  return                               { bg: '#f1f5f9', text: '#475569' };
}

// ── Skill chip ────────────────────────────────────────────────────────────────
function SkillChip({ label, matched }) {
  return (
    <span
      className={`px-2 py-0.5 text-xs rounded-lg font-medium border transition-colors ${
        matched
          ? 'bg-accent/12 text-accent border-accent/25'
          : 'bg-slate-100 text-slate-500 border-slate-200'
      }`}
    >
      {label}
    </span>
  );
}

// ── UserCard ──────────────────────────────────────────────────────────────────
export default function UserCard({
  user,
  matchingSkills = [],
  matchScore,
  allSkills = [],
  onConnect,
  onEmail,
  variant = 'default',
  compact = false,
  className = '',
}) {
  const palette   = avatarPalette(user?.name);
  const initStr   = initials(user?.name);
  const hasMatch  = typeof matchScore === 'number';
  const hasSkills = matchingSkills.length > 0 || allSkills.length > 0;
  const hasActions = onConnect || onEmail;

  const dStyle = designationStyle(user?.designation ?? '');

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.13)' }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      className={`relative flex flex-col bg-white rounded-2xl border border-slate-200 shadow-softCard overflow-hidden ${compact ? 'p-4' : 'p-5'} ${className}`}
    >
      {/* ── Header ── */}
      <div className="flex items-start gap-3 mb-3">
        {/* Avatar */}
        <div
          className="w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 text-sm font-bold ring-2"
          style={{ background: palette.bg, color: palette.text, '--tw-ring-color': palette.ring }}
          aria-hidden
        >
          {initStr}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <p className="text-sm font-bold text-slate-900 truncate leading-snug">{user?.name ?? '—'}</p>
            {/* Match score badge */}
            {hasMatch && (
              <span className="flex-shrink-0 text-xs font-bold px-2.5 py-0.5 rounded-lg bg-accent/12 text-accent border border-accent/20">
                {matchScore}% match
              </span>
            )}
          </div>

          {/* Dept / campus row */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
            {user?.department && (
              <span className="text-xs text-slate-500 truncate">{user.department}</span>
            )}
            {user?.campus && (
              <>
                <span className="text-slate-300 text-[10px]">·</span>
                <span className="text-xs text-slate-400 flex items-center gap-0.5">
                  <Building2 size={10} className="flex-shrink-0" aria-hidden />
                  {user.campus}
                </span>
              </>
            )}
          </div>

          {/* Designation badge (faculty variant) */}
          {user?.designation && (
            <span
              className="inline-block mt-1.5 px-2 py-0.5 text-[10px] font-semibold rounded-md"
              style={{ background: dStyle.bg, color: dStyle.text }}
            >
              {user.designation}
            </span>
          )}
        </div>
      </div>

      {/* ── Match skill section (teammate variant) ── */}
      {matchingSkills.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">
            {matchingSkills.length} matching skill{matchingSkills.length !== 1 ? 's' : ''}
          </p>
          <div className="flex flex-wrap gap-1.5">
            {matchingSkills.map((s) => <SkillChip key={s} label={s} matched />)}
          </div>
        </div>
      )}

      {/* ── All skills (secondary, truncated) ── */}
      {allSkills.length > 0 && (
        <div className="mb-3">
          <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1.5">Skills</p>
          <div className="flex flex-wrap gap-1.5">
            {allSkills.slice(0, 6).map((s) => (
              <SkillChip
                key={s}
                label={s}
                matched={matchingSkills.map((m) => m.toLowerCase()).includes(s.toLowerCase())}
              />
            ))}
            {allSkills.length > 6 && (
              <span className="px-2 py-0.5 text-xs rounded-lg font-medium bg-slate-50 text-slate-400 border border-slate-200">
                +{allSkills.length - 6}
              </span>
            )}
          </div>
        </div>
      )}

      {/* ── Contact details (faculty variant) ── */}
      {(user?.email || user?.phone || user?.specialization) && (
        <div className="space-y-1.5 mb-3 pt-3 border-t border-slate-100 text-xs">
          {user.email && (
            <div className="flex items-center gap-2 min-w-0">
              <Mail size={12} className="text-slate-400 flex-shrink-0" aria-hidden />
              <a
                href={`mailto:${user.email}`}
                className="text-blue-600 hover:underline truncate"
              >
                {user.email}
              </a>
            </div>
          )}
          {user.phone && (
            <div className="flex items-center gap-2">
              <Phone size={12} className="text-slate-400 flex-shrink-0" aria-hidden />
              <span className="text-slate-600">{user.phone}</span>
            </div>
          )}
          {user.specialization && (
            <div className="flex items-start gap-2">
              <BookOpen size={12} className="text-slate-400 flex-shrink-0 mt-0.5" aria-hidden />
              <span className="text-slate-500 line-clamp-2 leading-relaxed">{user.specialization}</span>
            </div>
          )}
        </div>
      )}

      {/* ── Faculty type + campus tags ── */}
      {(user?.faculty_type || user?.campus) && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {user.campus && (
            <span className="text-[10px] px-2 py-0.5 rounded-lg font-medium bg-blue-50 text-blue-600 border border-blue-100">
              {user.campus}
            </span>
          )}
          {user.faculty_type && (
            <span
              className="text-[10px] px-2 py-0.5 rounded-lg font-medium border"
              style={
                user.faculty_type === 'Teaching'
                  ? { background: '#f0fdf4', color: '#15803d', borderColor: '#bbf7d0' }
                  : { background: '#faf5ff', color: '#7e22ce', borderColor: '#e9d5ff' }
              }
            >
              {user.faculty_type}
            </span>
          )}
        </div>
      )}

      {/* ── Actions ── */}
      {hasActions && (
        <div className="mt-auto pt-1 flex items-center gap-2">
          {onConnect && (
            <button
              type="button"
              onClick={() => onConnect(user)}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent text-bg text-xs font-bold hover:opacity-90 active:scale-[0.97] transition-all duration-200"
            >
              <UserPlus size={13} />
              Connect
            </button>
          )}
          {onEmail && user && user.email && (
            <button
              type="button"
              onClick={() => {
                if (!user || !user.email) return;
                window.open(`mailto:${user.email}?subject=Team%20Up&body=Let%27s%20collaborate`, '_self');
              }}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:border-slate-300 active:scale-[0.97] transition-all duration-200"
            >
              <Mail size={12} />
              Email
            </button>
          )}
          {!onConnect && !user?.email && onEmail && (
            <button
              type="button"
              onClick={() => onEmail(user)}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 active:scale-[0.97] transition-all duration-200"
            >
              View
              <ArrowRight size={12} />
            </button>
          )}
        </div>
      )}
    </motion.div>
  );
}
