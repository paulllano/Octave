export default function ApplicationLogo(props) {
    const { className, ...restProps } = props;
    return (
        <span 
            className={`text-2xl sm:text-3xl md:text-4xl font-black text-white ${className || ''}`}
            style={{
                textShadow: `
                    0 0 10px rgba(140, 0, 255, 0.8),
                    0 0 20px rgba(140, 0, 255, 0.6),
                    0 0 30px rgba(140, 0, 255, 0.4),
                    0 0 40px rgba(140, 0, 255, 0.3),
                    0 0 60px rgba(140, 0, 255, 0.2)
                `,
            }}
            {...restProps}
        >
            octave
        </span>
    );
}
