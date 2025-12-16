export default function InputLabel({
    value,
    className = '',
    children,
    ...props
}) {
    return (
        <label
            {...props}
            className={
                `block text-sm font-semibold text-gray-200 ` +
                className
            }
            style={{
                textShadow: '0 0 8px rgba(140, 0, 255, 0.3)',
            }}
        >
            {value ? value : children}
        </label>
    );
}
