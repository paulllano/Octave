import { useState, useEffect, useRef } from 'react';

/**
 * Custom hook for animating number counting from 0 to target value
 * Creates a smooth counting animation effect
 * 
 * @param {number} targetValue - The target number to count to
 * @param {number} duration - Animation duration in milliseconds (default: 2000)
 * @param {boolean} startImmediately - Whether to start animation immediately (default: true)
 * @returns {number} - The current animated count value
 */
export default function useCountAnimation(targetValue = 0, duration = 2000, startImmediately = true) {
    const [count, setCount] = useState(0);
    const [isAnimating, setIsAnimating] = useState(false);
    const animationRef = useRef(null);
    const startTimeRef = useRef(null);
    const previousValueRef = useRef(0);

    useEffect(() => {
        // If target value hasn't changed, don't animate
        if (targetValue === previousValueRef.current && previousValueRef.current !== undefined) {
            return;
        }

        // Initialize previous value on first render
        if (previousValueRef.current === undefined) {
            previousValueRef.current = 0;
            setCount(0);
        }

        // If target is 0 and we're starting from 0, set immediately
        if (targetValue === 0 && previousValueRef.current === 0) {
            setCount(0);
            return;
        }

        // Cancel any existing animation
        if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
        }

        // Start from previous value
        const startValue = previousValueRef.current;
        const endValue = targetValue;
        const difference = endValue - startValue;

        // If difference is 0, no need to animate
        if (difference === 0) {
            previousValueRef.current = endValue;
            return;
        }

        setIsAnimating(true);
        startTimeRef.current = null;

        const animate = (currentTime) => {
            if (!startTimeRef.current) {
                startTimeRef.current = currentTime;
            }

            const elapsed = currentTime - startTimeRef.current;
            const progress = Math.min(elapsed / duration, 1);

            // Ease-out cubic function for smooth deceleration
            const easeOutCubic = (t) => {
                return 1 - Math.pow(1 - t, 3);
            };

            const easedProgress = easeOutCubic(progress);
            const currentValue = Math.floor(startValue + (difference * easedProgress));

            setCount(currentValue);

            if (progress < 1) {
                animationRef.current = requestAnimationFrame(animate);
            } else {
                // Ensure we end exactly at target value
                setCount(endValue);
                previousValueRef.current = endValue;
                setIsAnimating(false);
            }
        };

        if (startImmediately) {
            animationRef.current = requestAnimationFrame(animate);
        }

        // Cleanup
        return () => {
            if (animationRef.current) {
                cancelAnimationFrame(animationRef.current);
            }
        };
    }, [targetValue, duration, startImmediately]);

    return count;
}

