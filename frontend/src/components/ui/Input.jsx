import { forwardRef } from 'react';

/**
 * Input — base text input with error / disabled / read-only states.
 *
 * Props:
 *   error      {string|boolean}  — if truthy, shows red ring + border
 *   ...all standard <input> props
 */
const Input = forwardRef(({
  id,
  type = 'text',
  value,
  onChange,
  placeholder,
  disabled = false,
  readOnly = false,
  error = false,
  'aria-invalid': ariaInvalid,
  'aria-describedby': ariaDescribedby,
  className = '',
  ...props
}, ref) => {
  const base = 'bg-slate-50 border text-slate-900 placeholder-slate-400';
  const borderColor = error
    ? 'border-red-400 focus:ring-red-400/40 focus:border-red-400'
    : 'border-slate-200 focus:ring-accent/40 focus:border-accent';

  return (
    <input
      ref={ref}
      id={id}
      type={type}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
      aria-invalid={ariaInvalid ?? !!error}
      aria-describedby={ariaDescribedby}
      className={`
        w-full rounded-xl px-3.5 py-2.5 text-sm
        focus:outline-none focus:ring-2
        disabled:opacity-50 disabled:cursor-not-allowed
        read-only:opacity-60 read-only:cursor-default
        transition-all duration-200
        ${base} ${borderColor} ${className}
      `.trim().replace(/\s+/g, ' ')}
      {...props}
    />
  );
});

Input.displayName = 'Input';
export default Input;
