/**
 * Centered loading spinner for simulated data fetch. Prevents layout shift when used in place of content.
 */
const LoadingSpinner = () => (
  <div className="flex items-center justify-center min-h-[200px]">
    <div
      className="animate-spin rounded-full border-4 border-[#1f2937] border-t-white w-8 h-8 transition-all duration-300"
      aria-label="Loading"
    />
  </div>
);

export default LoadingSpinner;
