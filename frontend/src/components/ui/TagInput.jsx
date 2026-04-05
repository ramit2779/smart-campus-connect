import { useState, useRef, useId } from 'react';
import { X } from 'lucide-react';

/**
 * TagInput — chip-based tag/skills input.
 *
 * Props:
 *   tags         {string[]}   — current tag array (controlled)
 *   onChange     {fn}         — called with updated string[] on every change
 *   placeholder  {string}     — input placeholder
 *   max          {number}     — maximum number of tags allowed (default 15)
 *   error        {string|bool}— red border when truthy
 *   id           {string}     — id for the hidden input (for label association)
 *   disabled     {boolean}
 */
export default function TagInput({
  tags = [],
  onChange,
  placeholder = 'Type and press Enter or comma…',
  max = 15,
  error = false,
  id,
  disabled = false,
}) {
  const inputId = useId();
  const resolvedId = id ?? inputId;
  const [inputVal, setInputVal] = useState('');
  const inputRef = useRef(null);

  const addTag = (raw) => {
    const trimmed = raw.trim().toLowerCase();
    if (!trimmed) return;
    if (tags.includes(trimmed)) { setInputVal(''); return; }
    if (tags.length >= max) return;
    onChange([...tags, trimmed]);
    setInputVal('');
  };

  const removeTag = (index) => {
    const next = tags.filter((_, i) => i !== index);
    onChange(next);
  };

  const handleKeyDown = (e) => {
    if ((e.key === 'Enter' || e.key === ',') && inputVal.trim()) {
      e.preventDefault();
      addTag(inputVal);
    } else if (e.key === 'Backspace' && !inputVal && tags.length > 0) {
      removeTag(tags.length - 1);
    }
  };

  const handleBlur = () => {
    if (inputVal.trim()) addTag(inputVal);
  };

  const handleChange = (e) => {
    const val = e.target.value;
    // auto-split on comma paste
    if (val.includes(',')) {
      val.split(',').forEach(addTag);
    } else {
      setInputVal(val);
    }
  };

  const borderColor = error
    ? 'border-red-400 focus-within:ring-red-400/40 focus-within:border-red-400'
    : 'border-slate-200 focus-within:ring-accent/40 focus-within:border-accent';

  const atMax = tags.length >= max;

  return (
    <div
      className={`
        flex flex-wrap gap-1.5 items-center min-h-[44px]
        w-full rounded-xl px-3 py-2
        bg-slate-50 border focus-within:ring-2
        transition-all duration-200 cursor-text
        ${borderColor}
        ${disabled ? 'opacity-50 pointer-events-none' : ''}
      `.trim().replace(/\s+/g, ' ')}
      onClick={() => inputRef.current?.focus()}
    >
      {tags.map((tag, i) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg text-xs font-semibold bg-accent/12 text-accent border border-accent/25"
        >
          {tag}
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); removeTag(i); }}
            className="flex items-center justify-center w-3.5 h-3.5 rounded-full hover:bg-accent/20 transition-colors"
            aria-label={`Remove ${tag}`}
            disabled={disabled}
          >
            <X size={9} strokeWidth={2.5} />
          </button>
        </span>
      ))}

      {!atMax && (
        <input
          ref={inputRef}
          id={resolvedId}
          type="text"
          value={inputVal}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onBlur={handleBlur}
          placeholder={tags.length === 0 ? placeholder : ''}
          disabled={disabled}
          className="flex-1 min-w-[120px] bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none"
          aria-label="Add skill tag"
        />
      )}

      {atMax && (
        <span className="text-xs text-slate-400 ml-1">Max {max} tags</span>
      )}
    </div>
  );
}
