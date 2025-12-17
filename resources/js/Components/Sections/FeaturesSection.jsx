import { useState, useEffect, useRef } from 'react';

const features = [
    {
        title: '1. Register & Login',
        description: 'Create your account to start your musical journey.',
        details: 'Click the "Register" button on the home page to create a new account. Fill in your name, email, and password. Once registered, use the "Login" button to sign in. Your account allows you to set your favorite song, discover other users, and build your music profile.',
    },
    {
        title: '2. Set Your Favorite Song',
        description: 'Choose the song that represents you and watch your profile come alive.',
        details: 'Navigate to "Profile" → "Music" from the menu. Use the search bar to find your favorite song from Spotify\'s vast library. Click "Set as Favorite" and optionally add a personal note explaining why this song means something to you. Watch as colors are automatically extracted from the album art and applied to your profile, creating a unique visual identity.',
    },
    {
        title: '3. Discover Other Users & Track Community Stats',
        description: 'Explore the community and see real-time statistics.',
        details: 'Go to the Dashboard and use the search bar to find other users by name - suggestions appear as you type, and clicking on any user opens their profile modal where you can see their favorite song, listen to previews, view their liked songs, and like them. The Dashboard also displays real-time community statistics (Active Users, Songs Discovered, Total Likes) that automatically update every 30 seconds and immediately after interactions, with smooth counting animations.',
    },
    {
        title: '4. Like Songs & Build Your Collection',
        description: 'Curate your music collection by liking songs from other users.',
        details: 'When viewing a user\'s profile, browse through their liked songs in the interactive 3D carousel. Click on any song to hear a preview and see its album art. Click the heart icon to like a song and add it to your collection. All your liked songs are displayed in your Profile/Music page, where you can interact with them in the carousel and watch as colors dynamically change based on the selected song.',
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
            <div 
                className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent to-transparent opacity-30"
                style={{
                    background: `linear-gradient(to right, transparent, #8C00FF, transparent)`,
                }}
            ></div>

            {/* Pulsating background light */}
            <div 
                className="absolute top-1/2 left-1/2 w-full max-w-6xl h-[80%] rounded-full blur-3xl pointer-events-none animate-pulse-glow-subtle"
                style={{
                    transform: 'translate(-50%, -50%)',
                    backgroundColor: '#8C00FF',
                }}
            ></div>

            <div className={`max-w-6xl mx-auto w-full relative z-10 transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                <h2
                    className="text-4xl md:text-6xl font-black mb-12 text-center text-white"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.8),
                            0 0 30px rgba(140, 0, 255, 0.8),
                            0 0 40px rgba(140, 0, 255, 0.8),
                            0 0 60px rgba(140, 0, 255, 0.8)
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
                                        ? 'bg-black/50'
                                        : 'bg-black/50'
                                } ${isVisible ? (isLeft ? 'slide-in-left' : 'slide-in-right') : 'opacity-0'}`}
                                style={{
                                    borderColor: openIndex === index ? '#8C00FF' : 'rgba(140, 0, 255, 0.3)',
                                    backgroundColor: openIndex === index ? 'rgba(140, 0, 255, 0.1)' : 'rgba(0, 0, 0, 0.5)',
                                    boxShadow: openIndex === index ? '0 0 50px rgba(140, 0, 255, 0.5)' : 'none',
                                    animationDelay: `${index * 0.15}s`,
                                }}
                                onMouseEnter={(e) => {
                                    if (openIndex !== index) {
                                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                        e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (openIndex !== index) {
                                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                                    }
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
                                                    0 0 20px rgba(140, 0, 255, 0.8),
                                                    0 0 30px rgba(140, 0, 255, 0.8),
                                                    0 0 40px rgba(140, 0, 255, 0.8)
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
                                                    0 0 20px rgba(140, 0, 255, 0.8),
                                                    0 0 30px rgba(140, 0, 255, 0.8)
                                                `,
                                            }}
                                        >
                                            {feature.description}
                                        </p>
                                    </div>
                                
                                {/* Dropdown Arrow */}
                                <svg
                                    className={`w-6 h-6 transition-transform duration-300 ${
                                        openIndex === index ? 'rotate-180' : ''
                                    }`}
                                    style={{
                                        color: '#8C00FF',
                                    }}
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
                                    <div 
                                        className="border-t pt-4"
                                        style={{
                                            borderColor: 'rgba(140, 0, 255, 0.3)',
                                        }}
                                    >
                                        <p 
                                            className="text-white leading-relaxed font-bold"
                                            style={{
                                                textShadow: `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.8),
                                                    0 0 30px rgba(140, 0, 255, 0.8),
                                                    0 0 40px rgba(140, 0, 255, 0.8)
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
                                <div 
                                    className="absolute inset-0 rounded-lg pointer-events-none animate-pulse"
                                    style={{
                                        backgroundColor: 'rgba(140, 0, 255, 0.1)',
                                    }}
                                ></div>
                            )}
                        </div>
                    );
                    })}
                </div>
            </div>
        </section>
    );
}

