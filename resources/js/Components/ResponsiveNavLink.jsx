import { Link } from '@inertiajs/react';

export default function ResponsiveNavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={`flex w-full items-start border-l-4 py-2 pe-4 ps-3 text-white text-base font-bold transition duration-150 ease-in-out focus:outline-none ${
                active ? 'focus:border-[#8C00FF]' : 'border-transparent'
            } ${className}`}
            style={{
                borderColor: active ? '#8C00FF' : 'transparent',
                backgroundColor: active ? 'rgba(140, 0, 255, 0.1)' : 'transparent',
                textShadow: `
                    0 0 10px rgba(140, 0, 255, 0.8),
                    0 0 20px rgba(140, 0, 255, 0.8),
                    0 0 30px rgba(140, 0, 255, 0.8),
                    0 0 40px rgba(140, 0, 255, 0.8)
                `,
            }}
            onMouseEnter={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                    e.target.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                }
            }}
            onMouseLeave={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'transparent';
                    e.target.style.backgroundColor = 'transparent';
                }
            }}
            onFocus={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                    e.target.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                }
            }}
            onBlur={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'transparent';
                    e.target.style.backgroundColor = 'transparent';
                }
            }}
        >
            {children}
        </Link>
    );
}
