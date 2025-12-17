import { useEffect, useRef, useState } from 'react';
import AudioBarsBackground from '@/Components/AudioBarsBackground';

export default function HeroSection() {
    const sectionRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const letters = ['O', 'C', 'T', 'A', 'V', 'E'];
    
    // Generate randomized order and delays for letters to appear
    const [letterDelaysMap] = useState(() => {
        // Create array of indices [0, 1, 2, 3, 4, 5]
        const indices = letters.map((_, i) => i);
        // Shuffle the array to get randomized order
        for (let i = indices.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [indices[i], indices[j]] = [indices[j], indices[i]];
        }
        
        // Create a map: letter index -> delay
        const delaysMap = {};
        let currentDelay = 0;
        indices.forEach((letterIndex) => {
            delaysMap[letterIndex] = currentDelay;
            currentDelay += 0.1 + Math.random() * 0.3; // 0.1s to 0.4s between each letter
        });
        
        return delaysMap;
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

    const scrollToNext = () => {
        // Find the scroll container (parent with snap-y)
        const scrollContainer = document.querySelector('.snap-y.snap-mandatory');
        
        if (scrollContainer) {
            // Get current scroll position
            const currentScroll = scrollContainer.scrollTop;
            const viewportHeight = window.innerHeight;
            
            // Calculate next section position (snap to next viewport)
            const nextScroll = Math.ceil(currentScroll / viewportHeight) * viewportHeight;
            
            // Scroll to next section
            scrollContainer.scrollTo({
                top: nextScroll || viewportHeight,
                behavior: 'smooth'
            });
        } else {
            // Fallback: find next section element
            const heroSection = document.querySelector('section');
            const nextSection = heroSection?.nextElementSibling;
            
            if (nextSection) {
                nextSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
            } else {
                // Final fallback to window scroll
                window.scrollTo({
                    top: window.innerHeight,
                    behavior: 'smooth'
                });
            }
        }
    };

    // Color #3EC70B = rgb(62, 199, 11)
    const letterColor = '#3EC70B';
    const textShadow = `
        0 0 10px rgba(62, 199, 11, 0.5),
        0 0 20px rgba(62, 199, 11, 0.4),
        0 0 30px rgba(62, 199, 11, 0.3),
        0 0 40px rgba(62, 199, 11, 0.2),
        0 0 60px rgba(62, 199, 11, 0.15),
        0 0 80px rgba(62, 199, 11, 0.1)
    `;

    return (
        <section 
            ref={sectionRef}
            className="snap-start min-h-screen flex items-center justify-center relative bg-black overflow-hidden"
        >
            {/* Subtle background effects */}
            <div className="absolute inset-0 opacity-5">
                <div 
                    className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse"
                    style={{ backgroundColor: '#8C00FF' }}
                ></div>
                <div 
                    className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse" 
                    style={{ 
                        animationDelay: '1s',
                        backgroundColor: '#8C00FF',
                    }}
                ></div>
            </div>

            {/* Audio Bars Background - Behind OCTAVE */}
            <div className="absolute inset-0 flex items-center justify-center z-0">
                <div className="w-full max-w-[90vw] h-[60vh]">
                    <AudioBarsBackground barCount={40} className="w-full h-full" />
                </div>
            </div>

            {/* Main Title - Split into individual letters */}
            <div className="relative z-10 text-center px-4">
                <h1
                    className="text-[20vw] sm:text-[18vw] md:text-[22vw] lg:text-[18vw] font-black leading-none flex items-center justify-center"
                    style={{
                        fontFamily: 'Doto, sans-serif',
                        letterSpacing: '-0.02em',
                    }}
                >
                    {letters.map((letter, index) => {
                        const delay = letterDelaysMap[index] || 0;
                        
                        return (
                            <span
                                key={index}
                                className="inline-block pop-up-random"
                                style={{
                                    animationDelay: isVisible ? `${delay}s` : '0s',
                                    color: letterColor,
                                    opacity: isVisible ? 0.6 : 0,
                                    textShadow: textShadow,
                                }}
                            >
                                {letter}
                            </span>
                        );
                    })}
                </h1>
            </div>

            {/* Scroll Hint Arrow */}
            <button
                onClick={scrollToNext}
                className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20 text-[#8C00FF] hover:text-white transition-colors duration-300 animate-bounce-arrow"
                aria-label="Scroll down"
            >
                <svg
                    className="w-8 h-8"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={3}
                        d="M19 14l-7 7m0 0l-7-7m7 7V3"
                    />
                </svg>
            </button>

        </section>
    );
}

