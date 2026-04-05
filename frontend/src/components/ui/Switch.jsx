/**
 * Accessible switch (toggle) component. Shadcn-style API.
 */
const Switch = ({
  id,
  checked = false,
  onCheckedChange,
  disabled = false,
  className = '',
  'aria-label': ariaLabel,
  ...props
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={ariaLabel}
    disabled={disabled}
    onClick={() => onCheckedChange?.(!checked)}
    className={`relative inline-flex h-6 w-11 flex-shrink-0 rounded-full border-0 transition-colors focus:outline-none focus:ring-2 focus:ring-accent focus:ring-offset-2 focus:ring-offset-bg disabled:opacity-50 disabled:pointer-events-none ${
      checked ? 'bg-accent' : 'bg-slate-600'
    } ${className}`.trim()}
    {...props}
  >
    <span
      className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform translate-y-0.5 ${
        checked ? 'translate-x-5' : 'translate-x-0.5'
      }`}
      aria-hidden
    />
  </button>
);

export default Switch;
