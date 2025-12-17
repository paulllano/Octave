import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export default forwardRef(function TextInput(
    { type = 'text', className = '', isFocused = false, ...props },
    ref,
) {
    const localRef = useRef(null);

    useImperativeHandle(ref, () => ({
        focus: () => localRef.current?.focus(),
    }));

    useEffect(() => {
        if (isFocused) {
            localRef.current?.focus();
        }
    }, [isFocused]);

    return (
        <input
            {...props}
            type={type}
            className={
                'rounded-md bg-black/50 text-white placeholder-gray-500 shadow-sm focus:ring-2 ' +
                className
            }
            style={{
                borderColor: 'rgba(140, 0, 255, 0.3)',
                ...props.style,
            }}
            onFocus={(e) => {
                e.target.style.borderColor = '#8C00FF';
                e.target.style.boxShadow = '0 0 0 2px rgba(140, 0, 255, 0.3)';
                if (props.onFocus) props.onFocus(e);
            }}
            onBlur={(e) => {
                e.target.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                e.target.style.boxShadow = 'none';
                if (props.onBlur) props.onBlur(e);
            }}
            ref={localRef}
        />
    );
});
