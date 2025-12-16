import { useEffect, useRef } from 'react';

export default function PixelLightEffect({ children, className = '', delay = 0, pixelSize = 12 }) {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const animationFrameRef = useRef(null);
    const pixelsRef = useRef([]);
    const startTimeRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas || !containerRef.current) return;

        const container = containerRef.current;
        const ctx = canvas.getContext('2d');
        
        const resizeCanvas = () => {
            const rect = container.getBoundingClientRect();
            canvas.width = rect.width;
            canvas.height = rect.height;
            
            // Create pixel grid
            const cols = Math.ceil(canvas.width / pixelSize);
            const rows = Math.ceil(canvas.height / pixelSize);
            
            pixelsRef.current = [];
            for (let row = 0; row < rows; row++) {
                for (let col = 0; col < cols; col++) {
                    pixelsRef.current.push({
                        x: col * pixelSize,
                        y: row * pixelSize,
                        delay: (Math.random() * 1.5) + delay,
                        intensity: 0,
                    });
                }
            }
        };

        resizeCanvas();
        window.addEventListener('resize', resizeCanvas);

        // Animation function
        const animate = (currentTime) => {
            if (!startTimeRef.current) {
                startTimeRef.current = currentTime;
            }

            const elapsed = (currentTime - startTimeRef.current) / 1000; // Convert to seconds
            
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            
            pixelsRef.current.forEach((pixel) => {
                if (elapsed >= pixel.delay) {
                    const timeSinceStart = elapsed - pixel.delay;
                    // Light up effect - quick flash then fade
                    if (timeSinceStart < 0.1) {
                        pixel.intensity = Math.min(1, timeSinceStart * 10);
                    } else if (timeSinceStart < 0.3) {
                        pixel.intensity = 1;
                    } else if (timeSinceStart < 0.5) {
                        pixel.intensity = 1 - ((timeSinceStart - 0.3) / 0.2) * 0.7; // Fade to 30%
                    } else {
                        pixel.intensity = 0.3; // Maintain subtle glow
                    }
                } else {
                    pixel.intensity = 0;
                }

                // Draw pixel
                if (pixel.intensity > 0) {
                    ctx.fillStyle = `rgba(140, 0, 255, ${pixel.intensity * 0.6})`;
                    ctx.fillRect(pixel.x, pixel.y, pixelSize, pixelSize);
                }
            });

            animationFrameRef.current = requestAnimationFrame(animate);
        };

        // Start animation
        animationFrameRef.current = requestAnimationFrame(animate);

        return () => {
            window.removeEventListener('resize', resizeCanvas);
            if (animationFrameRef.current) {
                cancelAnimationFrame(animationFrameRef.current);
            }
        };
    }, [delay, pixelSize]);

    return (
        <div 
            ref={containerRef} 
            className={`relative ${className}`}
            style={{ overflow: 'hidden' }}
        >
            {/* Canvas for pixel effect */}
            <canvas
                ref={canvasRef}
                className="absolute inset-0 pointer-events-none z-0"
                style={{ mixBlendMode: 'screen' }}
            />
            
            {/* Content */}
            <div className="relative z-10">
                {children}
            </div>
        </div>
    );
}

