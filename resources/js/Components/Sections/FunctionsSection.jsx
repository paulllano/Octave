import { useEffect, useRef } from 'react';

const features = [
    {
        icon: '🎵',
        title: "Click a person's name",
        description: 'Audio preview plays instantly',
    },
    {
        icon: '💛',
        title: 'Background pulses',
        description: 'Responds dynamically to music',
    },
    {
        icon: '👥',
        title: 'Interactive name list',
        description: 'Dynamic, scrollable profiles',
    },
    {
        icon: '🎨',
        title: 'Visualizer canvas',
        description: 'Immersive music reactions',
    },
    {
        icon: '📱',
        title: 'Single-page design',
        description: 'Minimal, seamless scrolling',
    },
    {
        icon: '🔐',
        title: 'Login/Register',
        description: 'Modal overlay authentication',
    },
];

export default function FunctionsSection() {
    const sectionRef = useRef(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('fade-in');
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
            className="snap-start min-h-screen flex items-center justify-center bg-black px-6 py-20 relative"
        >
            {/* Subtle divider glow line */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-[#8C00FF] to-transparent opacity-30"></div>

            <div className="max-w-6xl mx-auto w-full opacity-0 transition-opacity duration-1000">
                <h2
                    className="text-4xl md:text-6xl font-bold mb-12 text-center"
                    style={{
                        color: '#8C00FF',
                        textShadow: '0 0 20px rgba(140, 0, 255, 0.5)',
                    }}
                >
                    Core Features
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <div
                            key={index}
                            className="group relative p-6 rounded-lg border border-[#8C00FF]/20 hover:border-[#8C00FF]/50 transition-all duration-300 hover:shadow-[0_0_20px_rgba(140,0,255,0.3)]"
                            style={{
                                animationDelay: `${index * 100}ms`,
                            }}
                        >
                            {/* Glow effect on hover */}
                            <div className="absolute inset-0 rounded-lg bg-[#8C00FF]/0 group-hover:bg-[#8C00FF]/5 transition-all duration-300"></div>
                            
                            <div className="relative z-10">
                                <div className="text-4xl mb-4">{feature.icon}</div>
                                <h3
                                    className="text-xl font-bold mb-2"
                                    style={{
                                        color: '#8C00FF',
                                    }}
                                >
                                    {feature.title}
                                </h3>
                                <p className="text-gray-400 text-sm">
                                    {feature.description}
                                </p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

        </section>
    );
}

