import { SelectHTMLAttributes, forwardRef } from 'react';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', label, error, id, options, placeholder, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-[#273951] mb-1">
            {label}
          </label>
        )}
        <select
          ref={ref}
          id={id}
          className={`block w-full rounded-[4px] border px-3 py-2.5 text-[#061b31] text-sm bg-white focus:outline-none focus:border-[#533afd] focus:shadow-[0_0_0_2px_rgba(83,58,253,0.2)] transition-shadow ${
            error ? 'border-[#dc2626]' : 'border-[#e5edf5]'
          } ${className}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
        {error && <p className="mt-1 text-sm text-[#dc2626]">{error}</p>}
      </div>
    );
  }
);

Select.displayName = 'Select';
export { Select };
export type { SelectProps };
