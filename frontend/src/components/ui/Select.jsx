import { forwardRef } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * Select — styled <select> with chevron icon.
 *
 * Props:
 *   error      {string|boolean}  — red border/ring when truthy
 *   placeholder {string}         — adds a disabled first option
 *   children                     — <option> elements
 *   ...all standard <select> props
 */
const Select = forwardRef(({
  id,
  value,
  onChange,
  disabled = false,
  error = false,
  placeholder,
  className = '',
  children,
  ...props
}, ref) => {
  const borderColor = error
    ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400'
    : 'border-slate-200 focus:ring-accent/40 focus:border-accent';

  return (
    <div className="relative">
      <select
        ref={ref}
        id={id}
        value={value}
        onChange={onChange}
        disabled={disabled}
        aria-invalid={!!error}
        className={`
          w-full appearance-none rounded-xl px-3.5 py-2.5 pr-9 text-sm
          bg-slate-50 border text-slate-900
          focus:outline-none focus:ring-2
          disabled:opacity-50 disabled:cursor-not-allowed
          transition-all duration-200
          ${borderColor} ${className}
        `.trim().replace(/\s+/g, ' ')}
        {...props}
      >
        {placeholder && (
          <option value="" disabled hidden>{placeholder}</option>
        )}
        {children}
      </select>
      <ChevronDown
        size={15}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
        aria-hidden
      />
    </div>
  );
});

Select.displayName = 'Select';
export default Select;
