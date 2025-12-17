import { useEffect, useRef, useState } from 'react';

const teamMembers = [
    {
        name: 'Kent Andrew Quizada',
        role: 'Backend Developer',
        image: '/images/kent.png',
    },
    {
        name: 'Paul Matthew Llano',
        role: 'Frontend Developer',
        image: '/images/paul.png',
    },
    {
        name: 'Cedric Michael Uy',
        role: 'Team Lead',
        image: '/images/cedric.png',
    },
    {
        name: 'Sean Charnel Morales',
        role: 'Quality Assurance Engineer',
        image: '/images/sean.png',
    },
    {
        name: 'Jurls Earl Miguel Velasco',
        role: 'API Specialist',
        image: '/images/jurls.png',
    },
];

export default function MeetTheTeamSection() {
    const sectionRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(null);
    const [cardTilt, setCardTilt] = useState({}); // Track tilt for each card { index: { rotateX, rotateY } }
    const cardRefs = useRef({});

    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    } else {
                        setIsVisible(false);
                        setSelectedIndex(null); // Reset selection when section leaves viewport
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

    const toggleCard = (index) => {
        setSelectedIndex(selectedIndex === index ? null : index);
    };

    // Handle mouse move for tilt effect
    const handleCardMouseMove = (index, e) => {
        const card = cardRefs.current[index];
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10; // Max 10 degrees
        const rotateY = ((x - centerX) / centerX) * 10; // Max 10 degrees

        setCardTilt(prev => ({ ...prev, [index]: { rotateX, rotateY } }));
    };

    const handleCardMouseLeave = (index) => {
        setCardTilt(prev => ({ ...prev, [index]: { rotateX: 0, rotateY: 0 } }));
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

            <div className={`max-w-7xl mx-auto w-full relative z-10 transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                <h2
                    className="text-4xl md:text-6xl font-black mb-4 text-center text-white"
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
                    Meet the Team
                </h2>
                <p 
                    className="text-white text-center mb-12 text-lg font-bold"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.8),
                            0 0 30px rgba(140, 0, 255, 0.8),
                            0 0 40px rgba(140, 0, 255, 0.8)
                        `,
                    }}
                >
                    The creative minds behind Octave
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
                    {teamMembers.map((member, index) => {
                        const isLeft = index % 2 === 0;
                        
                        const tilt = cardTilt[index] || { rotateX: 0, rotateY: 0 };
                        
                        return (
                            <button
                                key={index}
                                ref={(el) => (cardRefs.current[index] = el)}
                                onClick={() => toggleCard(index)}
                                onMouseMove={(e) => handleCardMouseMove(index, e)}
                                onMouseLeave={() => handleCardMouseLeave(index)}
                                className={`relative border-2 rounded-lg p-6 transition-all duration-300 cursor-pointer ${
                                    selectedIndex === index
                                        ? 'bg-black/50'
                                        : 'bg-black/50'
                                } ${isVisible ? (isLeft ? 'slide-in-left' : 'slide-in-right') : 'opacity-0'}`}
                                style={{
                                    animationDelay: `${index * 0.15}s`,
                                    transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)${tilt.rotateX !== 0 || tilt.rotateY !== 0 ? ' scale(1.02)' : ''}`,
                                    transition: 'transform 0.1s ease-out',
                                    borderColor: selectedIndex === index ? '#8C00FF' : 'rgba(140, 0, 255, 0.3)',
                                    backgroundColor: selectedIndex === index ? 'rgba(140, 0, 255, 0.1)' : 'rgba(0, 0, 0, 0.5)',
                                    boxShadow: selectedIndex === index ? '0 0 50px rgba(140, 0, 255, 0.5)' : 'none',
                                }}
                                onMouseEnter={(e) => {
                                    if (selectedIndex !== index) {
                                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                        e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (selectedIndex !== index) {
                                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.5)';
                                    }
                                }}
                            >
                                {/* Glow effect when selected */}
                                {selectedIndex === index && (
                                    <div 
                                        className="absolute inset-0 rounded-lg pointer-events-none animate-pulse"
                                        style={{
                                            backgroundColor: 'rgba(140, 0, 255, 0.1)',
                                        }}
                                    ></div>
                                )}

                                {/* Member Card */}
                                <div className="text-center relative z-10">
                                    {/* Avatar Image */}
                                    <div 
                                        className="w-24 h-24 mx-auto mb-4 rounded-full border-2 overflow-hidden flex items-center justify-center relative"
                                        style={{
                                            borderColor: 'rgba(140, 0, 255, 0.3)',
                                            backgroundColor: 'rgba(140, 0, 255, 0.1)',
                                        }}
                                    >
                                        {member.image ? (
                                            <img
                                                src={member.image}
                                                alt={member.name}
                                                className="w-full h-full object-cover"
                                                onError={(e) => {
                                                    // Hide image and show initial on error
                                                    e.target.style.display = 'none';
                                                    const parent = e.target.parentElement;
                                                    const fallback = parent.querySelector('.avatar-fallback');
                                                    if (fallback) {
                                                        fallback.style.display = 'flex';
                                                    }
                                                }}
                                            />
                                        ) : null}
                                        <span 
                                            className="avatar-fallback text-3xl font-bold absolute inset-0 items-center justify-center"
                                            style={{
                                                color: '#8C00FF',
                                                display: member.image ? 'none' : 'flex',
                                            }}
                                        >
                                            {member.name.charAt(0)}
                                        </span>
                                    </div>

                                    <h3
                                        className="text-xl font-bold mb-2 text-white"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8),
                                                0 0 40px rgba(140, 0, 255, 0.8)
                                            `,
                                        }}
                                    >
                                        {member.name}
                                    </h3>
                                    <p 
                                        className="text-white text-sm font-bold"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8),
                                                0 0 40px rgba(140, 0, 255, 0.8)
                                            `,
                                        }}
                                    >
                                        {member.role}
                                    </p>
                                </div>
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}

