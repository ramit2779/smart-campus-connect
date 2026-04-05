/**
 * Hero section card for the dashboard top.
 * Left: welcome heading + subtext. Right: quick stat badge.
 */
const HeroCard = ({ userName, subtext, statBadge }) => (
  <div className="rounded-xl3 bg-bg border border-borderSoft p-8 shadow-soft relative overflow-hidden">
    <div className="flex flex-wrap items-start justify-between gap-4">
      <div>
        <h2 className="text-3xl font-semibold text-white">
          Welcome back, {userName}
        </h2>
        <p className="text-slate-400 text-sm mt-1">
          {subtext}
        </p>
      </div>
      {statBadge != null && statBadge !== '' && (
        <span className="rounded-full bg-accentSoft text-accent px-4 py-2 text-xs font-medium shrink-0">
          {statBadge}
        </span>
      )}
    </div>
  </div>
);

export default HeroCard;
