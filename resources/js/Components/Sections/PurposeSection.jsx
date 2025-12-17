import { useEffect, useRef, useState } from 'react';

// Helper component to render text with randomized word-by-word pop-up
const AnimatedText = ({ text, isVisible, baseDelay = 0, className = '', style = {} }) => {
    const words = text.split(' ');
    const [wordDelays] = useState(() => {
        // Generate random delays for each word (0 to 0.8 seconds from base delay) - faster
        return words.map(() => baseDelay + Math.random() * 0.8);
    });

    if (!isVisible) {
        // Return invisible placeholder to maintain layout
        return (
            <span className={className} style={{ opacity: 0, ...style }}>
                {text}
            </span>
        );
    }

    return (
        <span className={className} style={style}>
            {words.map((word, index) => (
                <span
                    key={index}
                    className="inline-block pop-up-random"
                    style={{
                        animationDelay: `${wordDelays[index]}s`,
                    }}
                >
                    {word}
                    {index < words.length - 1 && '\u00A0'}
                </span>
            ))}
        </span>
    );
};

export default function PurposeSection() {
    const sectionRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [delays] = useState(() => {
        // Headings appear first in randomized order (0 to 0.6 seconds) - faster
        const headingDelays = [
            Math.random() * 0.6,
            Math.random() * 0.6,
            Math.random() * 0.6,
        ];
        // Shuffle array for true randomization
        for (let i = headingDelays.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [headingDelays[i], headingDelays[j]] = [headingDelays[j], headingDelays[i]];
        }
        
        return {
            // Headings - randomized order, appear first (0-0.6s) - faster
            background: headingDelays[0],
            octave: headingDelays[1],
            purpose: headingDelays[2],
        };
    });

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    } else {
                        // Reset animation when section leaves viewport
                        setIsVisible(false);
                    }
                });
            },
            { threshold: 0.2 }
        );

        if (sectionRef.current) {
            observer.observe(sectionRef.current);
        }

        return () => {
            if (sectionRef.current) {
                observer.unobserve(sectionRef.current);
            }
        };
    }, []);

    return (
        <section
            ref={sectionRef}
            className="snap-start min-h-screen flex items-center justify-center bg-black px-4 relative overflow-hidden"
        >
            {/* Subtle divider glow line */}
            <div 
                className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent to-transparent opacity-30"
                style={{
                    background: `linear-gradient(to right, transparent, #8C00FF, transparent)`,
                }}
            ></div>

            {/* Pulsating background light underneath text */}
            <div 
                className="absolute top-1/2 left-1/2 w-full max-w-6xl h-[80%] rounded-full blur-3xl pointer-events-none animate-pulse-glow-subtle"
                style={{
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: '#8C00FF',
                }}
            ></div>

            <div className="max-w-5xl mx-auto text-center relative z-10">
                {/* Section Header */}
                <div className="mb-12">
                    <h2
                        className={`text-5xl md:text-7xl font-black mb-4 animate-pulse-glow-heading text-white ${isVisible ? 'pop-up-random' : 'opacity-0'}`}
                        style={{
                            fontFamily: 'Doto, sans-serif',
                            animationDelay: isVisible ? `${delays.background}s` : '0s',
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8),
                                0 0 40px rgba(140, 0, 255, 0.8),
                                0 0 60px rgba(140, 0, 255, 0.8)
                            `,
                        }}
                    >
                        Background
                    </h2>
                    <div 
                        className="w-24 h-1 mx-auto opacity-50"
                        style={{
                            backgroundColor: '#8C00FF',
                        }}
                    ></div>
                </div>

                {/* Main Content */}
                <div className="space-y-8 mb-12">
                    <p className="text-xl md:text-2xl text-white leading-relaxed max-w-4xl mx-auto font-bold">
                        <span 
                            className={`text-2xl md:text-3xl animate-pulse-glow-heading inline-block ${isVisible ? 'pop-up-random' : 'opacity-0'}`}
                            style={{
                                animationDelay: isVisible ? `${delays.octave}s` : '0s',
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        >
                            Octave
                        </span>
                        {' '}
                        <AnimatedText
                            text="is an experimental music-interaction website that transforms the way we connect with sound and identity."
                            isVisible={isVisible}
                            baseDelay={0.6}
                            className="text-xl md:text-2xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        />
                    </p>

                    <p className="text-lg md:text-xl text-white leading-relaxed max-w-3xl mx-auto font-bold">
                        <AnimatedText
                            text="Click a name, hear their favorite song, and watch dynamic gradients bloom from album art colors."
                            isVisible={isVisible}
                            baseDelay={0.6}
                            className="text-lg md:text-xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        />
                        {' '}
                        <AnimatedText
                            text="It's an immersive, artistic experience connecting identity to sound and visual art."
                            isVisible={isVisible}
                            baseDelay={0.6}
                            className="text-lg md:text-xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        />
                    </p>
                </div>

                {/* Purpose Statement */}
                <div 
                    className="mt-16 pt-12 border-t"
                    style={{
                        borderColor: 'rgba(140, 0, 255, 0.3)',
                    }}
                >
                    <h3
                        className={`text-3xl md:text-4xl font-bold mb-6 animate-pulse-glow-heading text-white ${isVisible ? 'pop-up-random' : 'opacity-0'}`}
                        style={{
                            animationDelay: isVisible ? `${delays.purpose}s` : '0s',
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8),
                                0 0 40px rgba(140, 0, 255, 0.8),
                                0 0 60px rgba(140, 0, 255, 0.8)
                            `,
                        }}
                    >
                        Purpose
                    </h3>
                    <p className="text-lg md:text-xl text-white leading-relaxed max-w-3xl mx-auto font-bold">
                        <AnimatedText
                            text="To create a unique, interactive space where music becomes a visual and emotional experience."
                            isVisible={isVisible}
                            baseDelay={0.6}
                            className="text-lg md:text-xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        />
                        {' '}
                        <AnimatedText
                            text="Each person's favorite song paints the interface with colors extracted from album art,"
                            isVisible={isVisible}
                            baseDelay={0.6}
                            className="text-lg md:text-xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        />
                        {' '}
                        <AnimatedText
                            text="creating a living canvas that breathes with every selection and bridges sound, identity, and visual art."
                            isVisible={isVisible}
                            baseDelay={0.6}
                            className="text-lg md:text-xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        />
                    </p>
                </div>
            </div>
        </section>
    );
}

