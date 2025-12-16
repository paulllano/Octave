import { useState, useEffect, useRef } from 'react';

// Sample data - replace with actual data from backend
const sampleNames = [
    { id: 1, name: 'Alex', song: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3' },
    { id: 2, name: 'Jordan', song: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3' },
    { id: 3, name: 'Sam', song: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3' },
    { id: 4, name: 'Taylor', song: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3' },
    { id: 5, name: 'Casey', song: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3' },
];

export default function NameListSection({ onNameClick }) {
    const [names, setNames] = useState(sampleNames);
    const [playingId, setPlayingId] = useState(null);
    const audioRef = useRef(null);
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

    const handleNameClick = (person) => {
        if (playingId === person.id) {
            // Stop if already playing
            if (audioRef.current) {
                audioRef.current.pause();
                audioRef.current.currentTime = 0;
            }
            setPlayingId(null);
            return;
        }

        setPlayingId(person.id);
        onNameClick(person.song, person.name);

        // Play audio
        if (audioRef.current) {
            audioRef.current.pause();
        }

        const audio = new Audio(person.song);
        audioRef.current = audio;
        audio.play();

        audio.onended = () => {
            setPlayingId(null);
        };

        audio.onerror = () => {
            setPlayingId(null);
            console.error('Error playing audio');
        };
    };

    return (
        <section
            ref={sectionRef}
            className="snap-start min-h-screen flex items-center justify-center bg-black px-6 py-20 relative"
        >
            {/* Subtle divider glow line */}
            <div className="absolute top-0 left-1/2 transform -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-[#8C00FF] to-transparent opacity-30"></div>

            <div className="max-w-4xl mx-auto w-full opacity-0 transition-opacity duration-1000">
                <h2
                    className="text-4xl md:text-6xl font-bold mb-12 text-center"
                    style={{
                        color: '#8C00FF',
                        textShadow: '0 0 20px rgba(140, 0, 255, 0.5)',
                    }}
                >
                    Click a Name
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {names.map((person) => (
                        <button
                            key={person.id}
                            onClick={() => handleNameClick(person)}
                            className={`
                                relative p-8 rounded-lg border-2 transition-all duration-300
                                ${
                                    playingId === person.id
                                        ? 'border-[#8C00FF] bg-[#8C00FF]/10 shadow-[0_0_30px_rgba(140,0,255,0.5)]'
                                        : 'border-[#8C00FF]/20 hover:border-[#8C00FF]/50 hover:bg-[#8C00FF]/5'
                                }
                            `}
                        >
                            {/* Pulsing glow when playing */}
                            {playingId === person.id && (
                                <div className="absolute inset-0 rounded-lg bg-[#8C00FF]/20 animate-ping"></div>
                            )}

                            <div className="relative z-10">
                                <div
                                    className="text-3xl md:text-4xl font-bold mb-2"
                                    style={{
                                        color: playingId === person.id ? '#8C00FF' : '#8C00FF',
                                        textShadow: playingId === person.id
                                            ? '0 0 20px rgba(140, 0, 255, 0.8)'
                                            : '0 0 10px rgba(140, 0, 255, 0.3)',
                                    }}
                                >
                                    {person.name}
                                </div>
                                {playingId === person.id && (
                                    <div className="text-sm text-[#8C00FF] mt-2 flex items-center justify-center gap-2">
                                        <span className="w-2 h-2 bg-[#8C00FF] rounded-full animate-pulse"></span>
                                        Playing...
                                    </div>
                                )}
                            </div>
                        </button>
                    ))}
                </div>
            </div>

        </section>
    );
}

