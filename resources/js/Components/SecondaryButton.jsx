export default function SecondaryButton({
    type = 'button',
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            type={type}
            className={
                `inline-flex items-center rounded-md border border-[#8C00FF]/50 bg-black/50 px-4 py-2 text-xs font-semibold uppercase tracking-widest text-[#8C00FF] shadow-sm transition duration-150 ease-in-out hover:bg-[#8C00FF]/10 hover:border-[#8C00FF] focus:outline-none focus:ring-2 focus:ring-[#8C00FF] focus:ring-offset-2 disabled:opacity-25 ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
