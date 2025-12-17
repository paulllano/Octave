import { Link } from '@inertiajs/react';

export default function NavLink({
    active = false,
    className = '',
    children,
    ...props
}) {
    return (
        <Link
            {...props}
            className={
                'inline-flex items-center border-b-2 px-1 pt-1 text-sm font-bold leading-5 transition duration-150 ease-in-out focus:outline-none text-white ' +
                (active ? 'focus:border-[#8C00FF]' : 'border-transparent') +
                className
            }
            style={{
                borderColor: active ? '#8C00FF' : 'transparent',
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
                }
            }}
            onMouseLeave={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'transparent';
                }
            }}
            onFocus={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                }
            }}
            onBlur={(e) => {
                if (!active) {
                    e.target.style.borderColor = 'transparent';
                }
            }}
        >
            {children}
        </Link>
    );
}
