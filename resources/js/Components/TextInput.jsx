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
                'rounded-md border-[#8C00FF]/30 bg-black/50 text-white placeholder-gray-500 shadow-sm focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50 ' +
                className
            }
            ref={localRef}
        />
    );
});
