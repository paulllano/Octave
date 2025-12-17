import { useEffect, useRef } from 'react';

export default function AudioBarsBackground({ barCount = 20, className = '' }) {
    const canvasRef = useRef(null);
    const animationFrameRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Disable image smoothing for pixelated effect
        ctx.imageSmoothingEnabled = false;
        
        const resizeCanvas = () => {
            canvas.width = canvas.offsetWidth;
            canvas.height = canvas.offsetHeight;
            // Re-disable smoothing after resize
            ctx.imageSmoothingEnabled = false;
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Create bars data
        const bars = Array.from({ length: barCount }, () => ({
            height: Math.random() * 0.5 + 0.2, // Random initial height
            speed: Math.random() * 0.02 + 0.01, // Random speed
            phase: Math.random() * Math.PI * 2, // Random phase
        }));

        const animate = () => {
            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const barWidth = canvas.width / barCount;
            const centerY = canvas.height / 2;
            const maxHeight = canvas.height * 0.8;
            const pixelSize = 4; // Pixel size for pixelated effect

            bars.forEach((bar, index) => {
                // Animate bar height with sine wave for smooth pulsing
                bar.phase += bar.speed;
                
                const wave = Math.sin(bar.phase);
                const normalizedWave = (wave + 1) / 2; // Convert from -1,1 to 0,1
                
                // Add some randomness and variation
                const variation = Math.sin(bar.phase * 2) * 0.3;
                const height = (normalizedWave + variation) * maxHeight;
                
                // Ensure minimum height for visibility
                const finalHeight = Math.max(height, maxHeight * 0.15);

                const x = index * barWidth;
                const barHeight = finalHeight / 2;
                
                // Thinner bars - reduced width
                const barDrawWidth = barWidth * 0.3; // Much thinner bars
                const barX = x + (barWidth - barDrawWidth) / 2; // Center the bar

                // Fade in/out based on bar height - when bar is small, fade out
                const heightRatio = finalHeight / maxHeight;
                const fadeInOut = Math.max(0, Math.min(1, (heightRatio - 0.15) / 0.3)); // Fade in from 15% to 45% of max height
                
                // Audio bars opacity set to 80%
                const baseOpacity = 0.6 * fadeInOut; // Fade in/out (base at 60% when visible)
                const maxOpacity = 0.8 * fadeInOut; // Fade in/out (max at 80% when visible)

                // Get primary color from CSS variable
                let primaryColor = '#8C00FF'; // Default purple
                if (typeof window !== 'undefined' && document && document.documentElement) {
                    try {
                        primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim() || '#8C00FF';
                    } catch (e) {
                        // Fall back to default if getComputedStyle fails
                        primaryColor = '#8C00FF';
                    }
                }
                const hex = primaryColor.replace('#', '');
                const r = parseInt(hex.substr(0, 2), 16);
                const g = parseInt(hex.substr(2, 2), 16);
                const b = parseInt(hex.substr(4, 2), 16);

                // Draw pixelated bars (top and bottom symmetric)
                const pixelHeight = Math.floor(barHeight / pixelSize) * pixelSize;
                
                // Top bar (pixelated) - draw from center upward
                for (let py = 0; py < pixelHeight; py += pixelSize) {
                    const pixelY = centerY - py - pixelSize;
                    const distanceFromCenter = py / pixelHeight;
                    const opacity = baseOpacity + (maxOpacity - baseOpacity) * (1 - distanceFromCenter);
                    
                    // Snap to pixel grid for true pixelated look
                    const snappedX = Math.floor(barX / pixelSize) * pixelSize;
                    const snappedY = Math.floor(pixelY / pixelSize) * pixelSize;
                    const snappedWidth = Math.ceil(barDrawWidth / pixelSize) * pixelSize;
                    
                    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
                    ctx.fillRect(snappedX, snappedY, snappedWidth, pixelSize);
                }

                // Bottom bar (pixelated) - draw from center downward
                for (let py = 0; py < pixelHeight; py += pixelSize) {
                    const pixelY = centerY + py;
                    const distanceFromCenter = py / pixelHeight;
                    const opacity = baseOpacity + (maxOpacity - baseOpacity) * (1 - distanceFromCenter);
                    
                    // Snap to pixel grid for true pixelated look
                    const snappedX = Math.floor(barX / pixelSize) * pixelSize;
                    const snappedY = Math.floor(pixelY / pixelSize) * pixelSize;
                    const snappedWidth = Math.ceil(barDrawWidth / pixelSize) * pixelSize;
                    
                    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${opacity})`;
                    ctx.fillRect(snappedX, snappedY, snappedWidth, pixelSize);
                }
            });

            animationFrameRef.current = requestAnimationFrame(animate);
        };

        animate();

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [barCount]);

    return (
        <canvas
            ref={canvasRef}
            className={`w-full h-full pointer-events-none ${className}`}
            style={{ mixBlendMode: 'normal' }}
        />
    );
}

