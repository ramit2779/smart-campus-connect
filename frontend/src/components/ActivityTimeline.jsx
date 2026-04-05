/**
 * Reusable vertical activity timeline.
 * Consumes activity list (e.g. from useActivity); does not modify event engine.
 */

const getRelativeTime = (isoString) => {
  const sec = Math.floor((Date.now() - new Date(isoString)) / 1000);
  if (sec < 60) return 'just now';
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86400) return `${Math.floor(sec / 3600)} hr ago`;
  return `${Math.floor(sec / 86400)} day(s) ago`;
};

const dotColorByType = {
  parking: 'bg-accent',
  query: 'bg-amber-500',
  announcement: 'bg-accent',
};

function ActivityTimeline({ activities = [], maxItems }) {
  const sorted = [...activities]
    .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const list = maxItems != null ? sorted.slice(0, maxItems) : sorted;

  if (list.length === 0) {
    return (
      <p className="text-slate-500 text-sm py-6 text-center">
        No recent activity yet.
      </p>
    );
  }

  return (
    <div className="relative">
      {/* vertical line */}
      <div
        className="absolute left-[7px] top-2 bottom-2 w-px bg-slate-700/60 rounded-full"
        aria-hidden
      />
      <ul className="space-y-6">
        {list.map((activity) => (
          <li key={activity.id} className="relative flex gap-4 pl-8 pb-6 last:pb-0">
            {/* dot */}
            <span
              className={`absolute left-0 w-3.5 h-3.5 rounded-full shadow-soft shrink-0 mt-0.5 ring-2 ring-bg ${
                dotColorByType[activity.type] ?? 'bg-slate-500'
              }`}
              aria-hidden
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-200 font-medium truncate">
                {activity.title}
              </p>
              <p className="text-xs text-slate-400 truncate mt-0.5">
                {activity.description}
              </p>
              <p className="text-xs text-slate-500 mt-1">
                {getRelativeTime(activity.timestamp)}
              </p>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default ActivityTimeline;
