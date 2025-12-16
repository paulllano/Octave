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
            className={`flex w-full items-start border-l-4 py-2 pe-4 ps-3 text-white ${
                active
                    ? 'border-[#8C00FF] bg-[#8C00FF]/10 focus:border-[#8C00FF] focus:bg-[#8C00FF]/20'
                    : 'border-transparent hover:border-[#8C00FF]/50 hover:bg-[#8C00FF]/5 focus:border-[#8C00FF]/50 focus:bg-[#8C00FF]/5'
            } text-base font-bold transition duration-150 ease-in-out focus:outline-none ${className}`}
            style={{
                textShadow: `
                    0 0 10px rgba(140, 0, 255, 0.8),
                    0 0 20px rgba(140, 0, 255, 0.6),
                    0 0 30px rgba(140, 0, 255, 0.4),
                    0 0 40px rgba(140, 0, 255, 0.3)
                `,
            }}
        >
            {children}
        </Link>
    );
}
