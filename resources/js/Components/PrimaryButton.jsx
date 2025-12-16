export default function PrimaryButton({
    className = '',
    disabled,
    children,
    ...props
}) {
    return (
        <button
            {...props}
            className={
                `inline-flex items-center rounded-md border border-transparent bg-[#3EC70B] px-4 py-2 text-xs font-semibold uppercase tracking-widest text-black transition duration-150 ease-in-out hover:bg-[#4ED71B] focus:outline-none focus:ring-2 focus:ring-[#3EC70B] focus:ring-offset-2 active:bg-[#2EB70A] shadow-[0_0_15px_rgba(62,199,11,0.5)] hover:shadow-[0_0_25px_rgba(62,199,11,0.7)] ${
                    disabled && 'opacity-25'
                } ` + className
            }
            disabled={disabled}
        >
            {children}
        </button>
    );
}
