/**
 * Reusable primary button using design tokens.
 */
const AppButton = ({ children, className = '', type = 'button', ...props }) => {
  return (
    <button
      type={type}
      className={`bg-accent hover:opacity-90 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 text-bg px-5 py-2 rounded-xl text-sm font-semibold shadow-soft transition duration-200 ease-out ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
};

export default AppButton;
