/**
 * InfoCard — General-purpose display card.
 *
 * Variants:
 *   'stat'    — large metric value, label, optional trend indicator (Dashboard stats)
 *   'detail'  — title + description + tags + optional actions (Parking zones, Announcements)
 *   'action'  — icon + title + subtitle + arrow CTA (Dashboard quick-links)
 *
 * Common props:
 *   title       {string}         — primary label / heading
 *   value       {string|number}  — big metric (stat variant)
 *   subtitle    {string}         — secondary text / description
 *   icon        {LucideIcon}     — icon component (all variants)
 *   tags        {string[]}       — tag chips below description
 *   trend       {number}         — positive = up, negative = down (stat variant)
 *   status      {'ok'|'warn'|'error'|'info'} — colours the accent bar (detail variant)
 *   actions     {Array<{label, onClick, variant?:'primary'|'ghost'}>}
 *   onClick     {function}       — makes whole card clickable
 *   to          {string}         — React Router link (wraps card in <Link>)
 *   accentColor {string}         — CSS colour override for top strip
 *   compact     {boolean}
 *   className   {string}
 */

import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, TrendingDown, Minus } from 'lucide-react';

// ── Status colour map ─────────────────────────────────────────────────────────
const STATUS_COLORS = {
  ok:    { bar: '#62D84E', icon: 'text-accent',     badge: 'bg-accent/10 text-accent border-accent/20' },
  warn:  { bar: '#f59e0b', icon: 'text-amber-500',  badge: 'bg-amber-500/10 text-amber-600 border-amber-500/20' },
  error: { bar: '#ef4444', icon: 'text-red-500',    badge: 'bg-red-500/10 text-red-600 border-red-200' },
  info:  { bar: '#3b82f6', icon: 'text-blue-500',   badge: 'bg-blue-500/10 text-blue-600 border-blue-200' },
  none:  { bar: '#e2e8f0', icon: 'text-slate-400',  badge: 'bg-slate-100 text-slate-500 border-slate-200' },
};

// ── Trend indicator ───────────────────────────────────────────────────────────
function TrendBadge({ value }) {
  if (value === undefined || value === null) return null;
  if (value > 0) return (
    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-accent/12 text-accent">
      <TrendingUp size={10} aria-hidden />+{value}%
    </span>
  );
  if (value < 0) return (
    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-red-500/10 text-red-500">
      <TrendingDown size={10} aria-hidden />{value}%
    </span>
  );
  return (
    <span className="inline-flex items-center gap-0.5 text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
      <Minus size={10} aria-hidden />—
    </span>
  );
}

// ── Tag chip ──────────────────────────────────────────────────────────────────
function Tag({ label, colorClass }) {
  return (
    <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-lg border ${colorClass ?? 'bg-slate-100 text-slate-500 border-slate-200'}`}>
      {label}
    </span>
  );
}

// ── Action button ─────────────────────────────────────────────────────────────
function ActionBtn({ label, onClick, variant = 'primary' }) {
  return variant === 'primary' ? (
    <button
      type="button"
      onClick={onClick}
      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-accent text-bg text-xs font-bold hover:opacity-90 active:scale-[0.97] transition-all duration-200"
    >
      {label}
    </button>
  ) : (
    <button
      type="button"
      onClick={onClick}
      className="flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 text-slate-600 text-xs font-semibold hover:bg-slate-50 hover:border-slate-300 active:scale-[0.97] transition-all duration-200"
    >
      {label}
    </button>
  );
}

// ── Inner card content, split by variant ─────────────────────────────────────
function CardContent({ variant, title, value, subtitle, icon: Icon, tags, trend, status, actions, accentColor, colorClass }) {
  const sc = STATUS_COLORS[status ?? 'none'];
  const barColor = accentColor ?? sc.bar;

  // STAT ──────────────────────────────────────────────────────────────────────
  if (variant === 'stat') {
    return (
      <>
        <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: barColor }} aria-hidden />
        <div className="flex items-start justify-between mb-2 mt-1">
          {Icon && (
            <div className="p-2 rounded-xl" style={{ background: `${barColor}18` }}>
              <Icon size={16} style={{ color: barColor }} aria-hidden />
            </div>
          )}
          <TrendBadge value={trend} />
        </div>
        <p className="text-2xl sm:text-3xl font-extrabold font-display mt-1 leading-none" style={{ color: barColor }}>
          {value ?? '—'}
        </p>
        <p className="text-xs font-bold text-slate-700 mt-1.5 truncate">{title}</p>
        {subtitle && <p className="text-[11px] text-slate-400 mt-0.5 truncate">{subtitle}</p>}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-2.5">
            {tags.map((t) => <Tag key={t} label={t} colorClass={colorClass} />)}
          </div>
        )}
      </>
    );
  }

  // DETAIL ────────────────────────────────────────────────────────────────────
  if (variant === 'detail') {
    return (
      <>
        <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl" style={{ background: barColor }} aria-hidden />
        <div className="flex items-start gap-3 mt-1 mb-2">
          {Icon && (
            <div className="p-2 rounded-xl flex-shrink-0" style={{ background: `${barColor}18` }}>
              <Icon size={16} style={{ color: barColor }} aria-hidden />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-slate-900 truncate">{title}</p>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed line-clamp-3">{subtitle}</p>
            )}
          </div>
        </div>
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 my-2.5">
            {tags.map((t) => <Tag key={t} label={t} colorClass={colorClass} />)}
          </div>
        )}
        {actions && actions.length > 0 && (
          <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-slate-100">
            {actions.map((a) => <ActionBtn key={a.label} {...a} />)}
          </div>
        )}
      </>
    );
  }

  // ACTION (default) ──────────────────────────────────────────────────────────
  return (
    <div className="flex items-center gap-4">
      {Icon && (
        <div
          className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 transition-colors group-hover:scale-105"
          style={{ background: `${barColor}18` }}
        >
          <Icon size={20} style={{ color: barColor }} aria-hidden />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-900 truncate">{title}</p>
        {subtitle && <p className="text-xs text-slate-500 mt-0.5 truncate">{subtitle}</p>}
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mt-1.5">
            {tags.map((t) => <Tag key={t} label={t} colorClass={colorClass} />)}
          </div>
        )}
      </div>
      <ArrowRight size={16} className="text-slate-400 group-hover:text-accent transition-colors flex-shrink-0" aria-hidden />
    </div>
  );
}

// ── InfoCard ──────────────────────────────────────────────────────────────────
export default function InfoCard({
  variant = 'action',
  title,
  value,
  subtitle,
  icon,
  tags,
  trend,
  status,
  actions,
  onClick,
  to,
  accentColor,
  colorClass,
  compact = false,
  className = '',
}) {
  const pad = compact ? 'p-4' : 'p-5';
  const baseClasses = `relative group bg-white rounded-2xl border border-slate-200 shadow-softCard overflow-hidden ${pad} ${className}`;

  const contentProps = { variant, title, value, subtitle, icon, tags, trend, status, actions, accentColor, colorClass };

  const motionProps = {
    whileHover: { y: -3, boxShadow: '0 12px 32px rgba(0,0,0,0.12)' },
    whileTap:   { scale: 0.985 },
    transition: { type: 'spring', stiffness: 340, damping: 26 },
  };

  // Linked version
  if (to) {
    return (
      <motion.div {...motionProps} className={baseClasses}>
        <Link to={to} className="absolute inset-0 z-10" aria-label={title} tabIndex={0} />
        <CardContent {...contentProps} />
      </motion.div>
    );
  }

  // Clickable version
  if (onClick) {
    return (
      <motion.button
        type="button"
        onClick={onClick}
        {...motionProps}
        className={`${baseClasses} w-full text-left focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2`}
      >
        <CardContent {...contentProps} />
      </motion.button>
    );
  }

  // Display-only
  return (
    <motion.div {...motionProps} className={baseClasses}>
      <CardContent {...contentProps} />
    </motion.div>
  );
}
