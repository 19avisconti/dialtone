import { ButtonHTMLAttributes, forwardRef } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'ghost' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  full?: boolean;
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', loading, disabled, full, children, ...props }, ref) => {
    const base =
      'inline-flex items-center justify-center font-normal transition-colors focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed';

    const variants: Record<string, string> = {
      primary: 'bg-[#533afd] text-white hover:bg-[#4434d4] focus:shadow-[0_0_0_2px_rgba(83,58,253,0.4)]',
      ghost: 'bg-transparent text-[#533afd] border border-[#b9b9f9] hover:bg-[rgba(83,58,253,0.05)]',
      outline: 'bg-transparent text-[#273951] border border-[#e5edf5] hover:bg-[#f6f9fc]',
      danger: 'bg-[#dc2626] text-white hover:bg-[#b91c1c]',
    };

    const sizes: Record<string, string> = {
      sm: 'px-3 py-1.5 text-sm rounded-[4px]',
      md: 'px-4 py-2.5 text-sm rounded-[4px]',
      lg: 'px-5 py-3 text-base rounded-[4px]',
    };

    return (
      <button
        ref={ref}
        className={`${base} ${variants[variant]} ${sizes[size]} ${full ? 'w-full' : ''} ${className}`}
        disabled={disabled || loading}
        {...props}
      >
        {loading && (
          <svg
            className="animate-spin -ml-1 mr-2 h-4 w-4"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        )}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
export { Button };
export type { ButtonProps };
