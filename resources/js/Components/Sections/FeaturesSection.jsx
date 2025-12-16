import { useState, useEffect, useRef } from 'react';

const features = [
    {
        title: 'Color Extraction Magic',
        description: 'Watch as colors are automatically extracted from album art.',
        details: 'Our advanced algorithm analyzes album artwork and extracts dominant colors in real-time. These colors are then used to create dynamic gradients that transform the entire interface, making each song a unique visual experience.',
    },
    {
        title: 'Dynamic Color Theming',
        description: 'Experience interfaces that adapt to your favorite song\'s colors.',
        details: 'Every section of your profile, from backgrounds to borders and glows, dynamically changes based on the colors extracted from your favorite song\'s album art. The interface becomes a living canvas that reflects your musical identity.',
    },
    {
        title: 'Audio Preview & Visual Sync',
        description: 'Hear 30-second previews while watching colors come alive.',
        details: 'Click on any user or song to hear a preview, and watch as the interface smoothly transitions to match the album art colors. The colors morph and blend in real-time, creating a seamless audio-visual experience.',
    },
    {
        title: 'Personalized Music Identity',
        description: 'Share your favorite song and let it define your visual presence.',
        details: 'Set your favorite song and watch as your profile transforms with colors extracted from its album art. Browse other users\' profiles and see how their music choices create unique visual identities through color extraction.',
    },
];

export default function FeaturesSection() {
    const sectionRef = useRef(null);
    const [openIndex, setOpenIndex] = useState(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    } else {
                        // Reset animation when section leaves viewport
                        setIsVisible(false);
                        setOpenIndex(null); // Also close any open boxes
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

    const toggleBox = (index) => {
        setOpenIndex(openIndex === index ? null : index);
    };

    return (
        <section
            ref={sectionRef}
            className="snap-start min-h-screen flex items-center justify-center bg-black px-6 py-20 relative overflow-hidden"
        >
            {/* Subtle divider glow line */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-[#8C00FF] to-transparent opacity-30"></div>

            {/* Pulsating background light */}
            <div 
                className="absolute top-1/2 left-1/2 w-full max-w-6xl h-[80%] bg-[#8C00FF] rounded-full blur-3xl pointer-events-none animate-pulse-glow-subtle"
                style={{
                    transform: 'translate(-50%, -50%)',
                }}
            ></div>

            <div className={`max-w-6xl mx-auto w-full relative z-10 transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                <h2
                    className="text-4xl md:text-6xl font-black mb-12 text-center text-white"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.6),
                            0 0 30px rgba(140, 0, 255, 0.4),
                            0 0 40px rgba(140, 0, 255, 0.3),
                            0 0 60px rgba(140, 0, 255, 0.2)
                        `,
                        fontFamily: 'Doto, sans-serif',
                    }}
                >
                    How to Use
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {features.map((feature, index) => {
                        const isLeft = index % 2 === 0; // Even indices slide from left, odd from right
                        return (
                            <div
                                key={index}
                                className={`relative border-2 rounded-lg overflow-hidden transition-all duration-300 ${
                                    openIndex === index
                                        ? 'border-[#8C00FF] bg-[#8C00FF]/10 shadow-[0_0_30px_rgba(140,0,255,0.5)]'
                                        : 'border-[#8C00FF]/30 bg-black/50 hover:border-[#8C00FF]/50 hover:bg-[#8C00FF]/5'
                                } ${isVisible ? (isLeft ? 'slide-in-left' : 'slide-in-right') : 'opacity-0'}`}
                                style={{
                                    animationDelay: `${index * 0.15}s`,
                                }}
                            >
                                {/* Header - Always visible */}
                                <button
                                    onClick={() => toggleBox(index)}
                                    className="w-full p-6 text-left flex items-center justify-between group"
                                >
                                    <div className="flex-1">
                                        <h3
                                            className="text-xl font-bold mb-1 text-white"
                                            style={{
                                                textShadow: `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.6),
                                                    0 0 30px rgba(140, 0, 255, 0.4),
                                                    0 0 40px rgba(140, 0, 255, 0.3)
                                                `,
                                            }}
                                        >
                                            {feature.title}
                                        </h3>
                                        <p 
                                            className="text-white text-sm font-bold"
                                            style={{
                                                textShadow: `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.6),
                                                    0 0 30px rgba(140, 0, 255, 0.4)
                                                `,
                                            }}
                                        >
                                            {feature.description}
                                        </p>
                                    </div>
                                
                                {/* Dropdown Arrow */}
                                <svg
                                    className={`w-6 h-6 text-[#8C00FF] transition-transform duration-300 ${
                                        openIndex === index ? 'rotate-180' : ''
                                    }`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M19 9l-7 7-7-7"
                                    />
                                </svg>
                            </button>

                            {/* Dropdown Content */}
                            <div
                                className={`overflow-hidden transition-all duration-300 ease-in-out ${
                                    openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                                }`}
                            >
                                <div className="px-6 pb-6 pt-0">
                                    <div className="border-t border-[#8C00FF]/20 pt-4">
                                        <p 
                                            className="text-white leading-relaxed font-bold"
                                            style={{
                                                textShadow: `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.6),
                                                    0 0 30px rgba(140, 0, 255, 0.4),
                                                    0 0 40px rgba(140, 0, 255, 0.3)
                                                `,
                                            }}
                                        >
                                            {feature.details}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Glow effect when open */}
                            {openIndex === index && (
                                <div className="absolute inset-0 rounded-lg bg-[#8C00FF]/10 pointer-events-none animate-pulse"></div>
                            )}
                        </div>
                    );
                    })}
                </div>
            </div>
        </section>
    );
}

