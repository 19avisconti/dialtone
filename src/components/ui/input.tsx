import { InputHTMLAttributes, forwardRef } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className = '', label, error, id, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-[#273951] mb-1">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={id}
          className={`block w-full rounded-[4px] border px-3 py-2.5 text-[#061b31] text-sm bg-white placeholder:text-[#64748d] placeholder:font-light focus:outline-none focus:border-[#533afd] focus:shadow-[0_0_0_2px_rgba(83,58,253,0.2)] transition-shadow ${
            error ? 'border-[#dc2626] focus:border-[#dc2626]' : 'border-[#e5edf5]'
          } ${className}`}
          style={{ fontFeatureSettings: '"ss01"' }}
          {...props}
        />
        {error && <p className="mt-1 text-sm text-[#dc2626]">{error}</p>}
      </div>
    );
  }
);

Input.displayName = 'Input';
export { Input };
export type { InputProps };
