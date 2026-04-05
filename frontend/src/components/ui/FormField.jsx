/**
 * FormField — Composable wrapper: label + children + error + hint.
 *
 * Props:
 *   label    {string}            — field label text
 *   htmlFor  {string}            — links label to input id
 *   error    {string}            — inline error message (shown in red)
 *   hint     {string}            — helper text below the field (shown in slate)
 *   required {boolean}           — appends a red asterisk to the label
 *   children                     — the input / select / textarea
 *   className {string}
 */
export default function FormField({ label, htmlFor, error, hint, required = false, children, className = '' }) {
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={htmlFor}
          className="text-xs font-semibold text-slate-600 uppercase tracking-wide select-none"
        >
          {label}
          {required && <span className="text-red-500 ml-0.5" aria-hidden>*</span>}
        </label>
      )}

      {children}

      {error && (
        <p
          id={htmlFor ? `${htmlFor}-error` : undefined}
          role="alert"
          className="flex items-center gap-1 text-xs font-medium text-red-500"
        >
          <svg className="w-3 h-3 flex-shrink-0" viewBox="0 0 12 12" fill="currentColor" aria-hidden>
            <path d="M6 1a5 5 0 1 0 0 10A5 5 0 0 0 6 1zm0 7.5a.75.75 0 1 1 0-1.5.75.75 0 0 1 0 1.5zM5.25 4.5a.75.75 0 0 1 1.5 0v2a.75.75 0 0 1-1.5 0v-2z"/>
          </svg>
          {error}
        </p>
      )}

      {hint && !error && (
        <p className="text-xs text-slate-400 leading-relaxed">{hint}</p>
      )}
    </div>
  );
}
