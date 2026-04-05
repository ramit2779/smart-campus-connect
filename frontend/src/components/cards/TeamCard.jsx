/**
 * TeamCard — Reusable card for an open project team.
 *
 * Props:
 *   team              {object}   — { id, name, description?, requiredSkills[], commonSkills[], compatibilityPercent }
 *   onJoin            {function} — called with team when primary action is triggered (optional)
 *   onView            {function} — called with team when secondary action is triggered (optional)
 *   compact           {boolean}  — reduces padding for dense grids (default false)
 *   className         {string}   — extra class overrides
 */

import { motion } from 'framer-motion';
import { Users, ArrowRight, Zap } from 'lucide-react';

// ── Compatibility colour ramp ─────────────────────────────────────────────────
function compatStyle(pct) {
  if (pct >= 70) return { pill: 'bg-accent/15 text-accent border-accent/25',    bar: '#62D84E', ring: 'ring-accent/20' };
  if (pct >= 40) return { pill: 'bg-amber-500/12 text-amber-600 border-amber-500/20', bar: '#f59e0b', ring: 'ring-amber-500/15' };
  return               { pill: 'bg-slate-100 text-slate-500 border-slate-200',  bar: '#94a3b8', ring: 'ring-slate-200' };
}

// ── Skill chip ────────────────────────────────────────────────────────────────
function SkillChip({ label, matched }) {
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 text-xs rounded-lg font-medium border transition-colors ${
        matched
          ? 'bg-accent/12 text-accent border-accent/25'
          : 'bg-slate-100 text-slate-500 border-slate-200'
      }`}
    >
      {matched && <span className="w-1 h-1 rounded-full bg-accent flex-shrink-0" aria-hidden />}
      {label}
    </span>
  );
}

// ── TeamCard ──────────────────────────────────────────────────────────────────
export default function TeamCard({ team, onJoin, onView, compact = false, className = '' }) {
  const pct     = team.compatibilityPercent ?? 0;
  const cs      = compatStyle(pct);
  const skills  = team.requiredSkills ?? [];
  const common  = (team.commonSkills ?? []).map((s) => s.toLowerCase());
  const hasActions = onJoin || onView;

  // Avatar icon area — first letter of team name in a coloured ring
  const initial = (team.name ?? '?').charAt(0).toUpperCase();

  return (
    <motion.div
      whileHover={{ y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.13)' }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      className={`relative flex flex-col bg-white rounded-2xl border border-slate-200 shadow-softCard overflow-hidden ${compact ? 'p-4' : 'p-5'} ${className}`}
    >
      {/* Top accent strip that colour-matches compatibility */}
      <div
        className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: cs.bar }}
        aria-hidden
      />

      {/* Header row */}
      <div className="flex items-start gap-3 mb-3 mt-1">
        {/* Team avatar */}
        <div
          className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold ring-2 ${cs.ring}`}
          style={{ background: `${cs.bar}18` }}
          aria-hidden
        >
          <span style={{ color: cs.bar }}>{initial}</span>
        </div>

        <div className="flex-1 min-w-0">
          <p className="text-sm font-bold text-slate-900 leading-snug truncate">{team.name}</p>
          {team.description && (
            <p className="text-xs text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">{team.description}</p>
          )}
        </div>

        {/* Compat badge */}
        <span className={`flex-shrink-0 text-xs font-bold px-2.5 py-1 rounded-lg border ${cs.pill}`}>
          {pct}%
        </span>
      </div>

      {/* Members hint */}
      <div className="flex items-center gap-1.5 mb-3">
        <Users size={11} className="text-slate-400 flex-shrink-0" aria-hidden />
        <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
          {skills.length} skill{skills.length !== 1 ? 's' : ''} required
        </span>
        {pct > 0 && (
          <>
            <span className="text-slate-200 text-[10px]">·</span>
            <Zap size={10} className="text-accent flex-shrink-0" aria-hidden />
            <span className="text-[10px] font-bold text-accent">{pct}% match</span>
          </>
        )}
      </div>

      {/* Compatibility bar */}
      {pct > 0 && (
        <div className="mb-3 h-1 w-full rounded-full bg-slate-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(pct, 100)}%` }}
            transition={{ duration: 0.6, delay: 0.1, ease: 'easeOut' }}
            className="h-full rounded-full"
            style={{ background: cs.bar }}
          />
        </div>
      )}

      {/* Skills */}
      {skills.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {skills.map((skill) => (
            <SkillChip
              key={skill}
              label={skill}
              matched={common.includes(skill.toLowerCase())}
            />
          ))}
        </div>
      )}

      {/* Actions */}
      {hasActions && (
        <div className="mt-auto flex items-center gap-2 pt-1">
          {onJoin && team && team.email && (
            <button
              type="button"
              onClick={() => {
                if (!team || !team.email) return;
                window.open(`mailto:${team.email}?subject=${encodeURIComponent(`Join ${team.name}`)}&body=I%20want%20to%20join%20your%20team`, '_self');
              }}
              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent text-bg text-xs font-bold hover:opacity-90 active:scale-[0.97] transition-all duration-200"
            >
              <Users size={13} />
              Request to Join
            </button>
          )}
          {onView && (
            <button
              type="button"
              onClick={() => onView(team)}
              className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:border-slate-300 active:scale-[0.97] transition-all duration-200"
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
