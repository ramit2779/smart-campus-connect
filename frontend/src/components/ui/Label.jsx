import { usePreferences } from '../../context/PreferencesContext';

const Label = ({ htmlFor, children, className = '', ...props }) => {
  const { darkMode } = usePreferences();
  const color = darkMode ? 'text-slate-300' : 'text-slate-700';
  return (
    <label
      htmlFor={htmlFor}
      className={`text-sm font-medium block mb-1.5 ${color} ${className}`.trim()}
      {...props}
    >
      {children}
    </label>
  );
};

export default Label;
