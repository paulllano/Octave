import { useState, useRef, useEffect } from 'react';
import { Spotify } from 'react-spotify-embed';

// Preview settings - start at 5 seconds, play for 15 seconds
const PREVIEW_START = 5; // Start playback at 5 seconds
const PREVIEW_DURATION = 15; // Play for 15 seconds

export default function CommunitySection({ communityUsers = [] }) {
    const sectionRef = useRef(null);
    const [isVisible, setIsVisible] = useState(false);
    const [activeCard, setActiveCard] = useState(null);
    const [playingCard, setPlayingCard] = useState(null);
    const [progress, setProgress] = useState({}); // Track progress for each card
    const [previewFailed, setPreviewFailed] = useState({}); // Track failed previews per user
    const [cardTilt, setCardTilt] = useState({}); // Track tilt for each card { userId: { rotateX, rotateY } }
    const audioRefs = useRef({});
    const previewCheckTimeouts = useRef({});
    const cardRefs = useRef({});

    // Intersection Observer for fade-in animation
    useEffect(() => {
        const observer = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        setIsVisible(true);
                    } else {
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

    // Handle audio playback - only one at a time
    const handleCardHover = (userId, song) => {
        setActiveCard(userId);
        
        // Check if preview URL exists and is valid
        if (!song?.preview_url) {
            // No preview available - Spotify link will be shown instead
            return;
        }

        // Validate preview URL format
        if (!song.preview_url.startsWith('http')) {
            console.error('Invalid preview URL format:', song.preview_url);
            return;
        }

        // Stop any currently playing audio
        Object.values(audioRefs.current).forEach((audio) => {
            if (audio && !audio.paused) {
                audio.pause();
                audio.currentTime = 0;
            }
        });

        // Get or create audio element
        let audio = audioRefs.current[userId];
        
        // If audio element doesn't exist yet, create it
        if (!audio && song.preview_url) {
            audio = new Audio();
            audio.src = song.preview_url;
            audio.preload = 'auto';
            audioRefs.current[userId] = audio;
            
            // Setup trimming and progress tracking
            const handleTimeUpdate = () => {
                const current = audio.currentTime;
                const maxTime = PREVIEW_START + PREVIEW_DURATION;
                
                // If we've reached the end of our trimmed preview, pause and reset
                if (current >= maxTime) {
                    audio.pause();
                    audio.currentTime = PREVIEW_START;
                    setPlayingCard(null);
                    setProgress(prev => ({ ...prev, [userId]: 0 }));
                    return;
                }

                // Calculate progress (0-100%) based on trimmed duration
                const relativeTime = current - PREVIEW_START;
                const progressPercent = Math.max(0, Math.min(100, (relativeTime / PREVIEW_DURATION) * 100));
                setProgress(prev => ({ ...prev, [userId]: progressPercent }));
            };

            audio.addEventListener('timeupdate', handleTimeUpdate);
            
            audio.addEventListener('ended', () => {
                setPlayingCard(null);
                setProgress(prev => ({ ...prev, [userId]: 0 }));
            });
            
            audio.addEventListener('error', (e) => {
                console.error('Audio playback error:', e);
                setPlayingCard(null);
                setProgress(prev => ({ ...prev, [userId]: 0 }));
            });

            audio.addEventListener('loadedmetadata', () => {
                // Ensure we start at PREVIEW_START
                if (audio.currentTime < PREVIEW_START) {
                    audio.currentTime = PREVIEW_START;
                }
            });

            audio.addEventListener('canplaythrough', () => {
                // Set start position
                audio.currentTime = PREVIEW_START;
                // Audio is ready to play
                audio.play().then(() => {
                    setPlayingCard(userId);
                }).catch((error) => {
                    // Browser autoplay policy may prevent playback
                    // This is expected behavior - user can click to play
                    console.debug('Autoplay prevented (user interaction required):', error);
                });
            });
        }
        
        // Play audio
        if (audio) {
            // If already loaded, play immediately
            if (audio.readyState >= 2) {
                // Ensure we're at the start position
                if (audio.currentTime < PREVIEW_START || 
                    audio.currentTime >= PREVIEW_START + PREVIEW_DURATION) {
                    audio.currentTime = PREVIEW_START;
                }
                audio.play().then(() => {
                    setPlayingCard(userId);
                }).catch((error) => {
                    // Browser autoplay policy may prevent playback
                    console.debug('Autoplay prevented:', error);
                });
            } else {
                // Load first, then play when ready
                audio.load();
            }
        }
    };

    const handleCardLeave = (userId) => {
        setActiveCard(null);
        const audio = audioRefs.current[userId];
        if (audio) {
            audio.pause();
            audio.currentTime = PREVIEW_START; // Reset to start position
        }
        setPlayingCard(null);
        setProgress(prev => ({ ...prev, [userId]: 0 }));
        // Reset tilt
        setCardTilt(prev => ({ ...prev, [userId]: { rotateX: 0, rotateY: 0 } }));
    };

    // Handle mouse move for tilt effect
    const handleCardMouseMove = (userId, e) => {
        const card = cardRefs.current[userId];
        if (!card) return;

        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const centerX = rect.width / 2;
        const centerY = rect.height / 2;

        const rotateX = ((y - centerY) / centerY) * -10; // Max 10 degrees
        const rotateY = ((x - centerX) / centerX) * 10; // Max 10 degrees

        setCardTilt(prev => ({ ...prev, [userId]: { rotateX, rotateY } }));
    };

    // Handle card click - more reliable for audio playback (explicit user interaction)
    const handleCardClick = (userId, song) => {
        setActiveCard(userId);
        
        // Check if preview URL exists and is valid
        if (!song?.preview_url) {
            // No preview available - Spotify link will be shown instead
            return;
        }

        // Validate preview URL format
        if (!song.preview_url.startsWith('http')) {
            console.error('Invalid preview URL format:', song.preview_url);
            return;
        }

        // Stop any currently playing audio
        Object.values(audioRefs.current).forEach((audio) => {
            if (audio && !audio.paused) {
                audio.pause();
                audio.currentTime = 0;
            }
        });

        // Get or create audio element
        let audio = audioRefs.current[userId];
        
        if (!audio) {
            audio = new Audio();
            audio.preload = 'auto';
            audioRefs.current[userId] = audio;
            
            // Setup trimming and progress tracking
            const handleTimeUpdate = () => {
                const current = audio.currentTime;
                const maxTime = PREVIEW_START + PREVIEW_DURATION;
                
                // If we've reached the end of our trimmed preview, pause and reset
                if (current >= maxTime) {
                    audio.pause();
                    audio.currentTime = PREVIEW_START;
                    setPlayingCard(null);
                    setProgress(prev => ({ ...prev, [userId]: 0 }));
                    return;
                }

                // Calculate progress (0-100%) based on trimmed duration
                const relativeTime = current - PREVIEW_START;
                const progressPercent = Math.max(0, Math.min(100, (relativeTime / PREVIEW_DURATION) * 100));
                setProgress(prev => ({ ...prev, [userId]: progressPercent }));
            };

            audio.addEventListener('timeupdate', handleTimeUpdate);
            
            audio.addEventListener('ended', () => {
                setPlayingCard(null);
                setProgress(prev => ({ ...prev, [userId]: 0 }));
            });
            
            audio.addEventListener('error', (e) => {
                console.error('Audio playback error:', e);
                setPlayingCard(null);
                setProgress(prev => ({ ...prev, [userId]: 0 }));
            });

            audio.addEventListener('loadedmetadata', () => {
                // Ensure we start at PREVIEW_START
                if (audio.currentTime < PREVIEW_START) {
                    audio.currentTime = PREVIEW_START;
                }
            });
        }

        // Set the source and play (clicks are explicit user interaction, so browsers allow playback)
        if (audio.src !== song.preview_url) {
            audio.src = song.preview_url;
        }
        
        // Reset to start position and play
        audio.currentTime = PREVIEW_START;
        audio.play().then(() => {
            setPlayingCard(userId);
        }).catch((error) => {
            // If play fails, try loading first
            audio.load();
            audio.addEventListener('canplaythrough', () => {
                audio.currentTime = PREVIEW_START;
                audio.play().then(() => {
                    setPlayingCard(userId);
                }).catch((err) => {
                    console.error('Error playing audio after load:', err);
                });
            }, { once: true });
        });
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            Object.values(audioRefs.current).forEach((audio) => {
                if (audio) {
                    audio.pause();
                    audio.currentTime = PREVIEW_START;
                }
            });
            // Clear all timeouts
            Object.values(previewCheckTimeouts.current).forEach((timeout) => {
                if (timeout) clearTimeout(timeout);
            });
        };
    }, []);

    if (communityUsers.length === 0) {
        return (
            <section className="snap-start min-h-screen flex items-center justify-center relative bg-black px-4 overflow-hidden">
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

                <div className="text-center max-w-4xl mx-auto relative z-10">
                    <h2
                        className="text-4xl md:text-6xl font-black mb-6 text-white"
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
                        Join the Musical Journey
                    </h2>
                    <p 
                        className="text-xl text-white mb-8 font-bold"
                        style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8),
                                0 0 40px rgba(140, 0, 255, 0.8)
                            `,
                        }}
                    >
                        Be the first to share your favorite song with the community!
                    </p>
                </div>
            </section>
        );
    }

    return (
        <section 
            ref={sectionRef}
            className="snap-start min-h-screen flex flex-col relative bg-black px-6 py-20 overflow-hidden"
            style={{ minHeight: 'calc(100vh + 200px)' }}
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

            <div className={`relative z-10 max-w-7xl mx-auto w-full flex flex-col transition-opacity duration-1000 ${isVisible ? 'opacity-100' : 'opacity-0'}`}>
                {/* Section Header */}
                <div className="text-center mb-12 flex-shrink-0">
                    <h2
                        className="text-4xl md:text-6xl font-black mb-6 text-white"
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
                        See What Our Community is Listening To
                    </h2>
                    <p 
                        className="text-xl md:text-2xl text-white max-w-3xl mx-auto font-bold"
                        style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8),
                                0 0 40px rgba(140, 0, 255, 0.8)
                            `,
                        }}
                    >
                        Discover the sounds that inspire our users
                    </p>
                </div>

                {/* User Cards Grid - 3 random users */}
                <div className="flex items-start justify-center mb-12">
                    {communityUsers.length > 0 && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                            {communityUsers.slice(0, 3).map((user, index) => {
                                const isActive = activeCard === user.id;
                                const isPlaying = playingCard === user.id;
                                const song = user.favoriteSong;

                                if (!song) return null;

                                const tilt = cardTilt[user.id] || { rotateX: 0, rotateY: 0 };
                                const isLeft = index % 2 === 0;

                                return (
                                    <div
                                        key={user.id}
                                        className={isVisible ? (isLeft ? 'slide-in-left' : 'slide-in-right') : 'opacity-0'}
                                        style={{
                                            animationDelay: `${index * 0.15}s`,
                                        }}
                                    >
                                        <CommunityUserCard
                                            user={user}
                                            song={song}
                                            isActive={isActive}
                                            isPlaying={isPlaying}
                                            tilt={tilt}
                                            audioElement={audioRefs.current[user.id]}
                                            playingCard={playingCard}
                                            cardRef={(el) => (cardRefs.current[user.id] = el)}
                                            onMouseEnter={() => handleCardHover(user.id, song)}
                                            onMouseLeave={() => handleCardLeave(user.id)}
                                            onMouseMove={(e) => handleCardMouseMove(user.id, e)}
                                            onClick={() => handleCardClick(user.id, song)}
                                            progress={progress[user.id] || 0}
                                            previewFailed={previewFailed[user.id]}
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* Call to Action - Hidden initially, visible on scroll */}
                <div className="text-center mt-auto pt-12 pb-12 flex-shrink-0">
                    <p 
                        className="text-white text-lg font-bold"
                        style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8),
                                0 0 40px rgba(140, 0, 255, 0.8)
                            `,
                        }}
                    >
                        Join the community and share your favorite song!
                    </p>
                </div>
            </div>
        </section>
    );
}

// Separate component to use hooks properly
function CommunityUserCard({ 
    user, 
    song, 
    isActive, 
    isPlaying, 
    tilt, 
    audioElement, 
    playingCard,
    cardRef,
    onMouseEnter,
    onMouseLeave,
    onMouseMove,
    onClick,
    progress,
    previewFailed
}) {
    return (
        <div className="relative group cursor-pointer">
            <div
                ref={cardRef}
                onMouseEnter={onMouseEnter}
                onMouseLeave={onMouseLeave}
                onMouseMove={onMouseMove}
                onClick={onClick}
                style={{
                    transform: `perspective(1000px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)${(tilt.rotateX !== 0 || tilt.rotateY !== 0) ? ' scale(1.02)' : ''}`,
                    transition: 'transform 0.1s ease-out',
                }}
                                    >
                                {/* Glow effect */}
                                <div
                                    className={`absolute -inset-1 rounded-lg transition-all duration-300 ${
                                        isActive
                                            ? 'opacity-75 blur-xl scale-105'
                                            : 'opacity-0 blur-md'
                                    }`}
                                    style={{
                                        backgroundColor: '#8C00FF',
                                        boxShadow: isActive
                                            ? '0 0 50px rgba(140, 0, 255, 0.5)'
                                            : 'none',
                                    }}
                                />

                                {/* Card Content */}
                                <div
                                    className={`relative bg-black/80 border-2 rounded-lg p-6 transition-all duration-300 ${
                                        isActive
                                            ? 'scale-105'
                                            : ''
                                    }`}
                                    style={{
                                        borderColor: isActive ? '#8C00FF' : 'rgba(140, 0, 255, 0.3)',
                                        boxShadow: isActive
                                            ? '0 0 50px rgba(140, 0, 255, 0.5)'
                                            : '0 0 20px rgba(140, 0, 255, 0.3)',
                                    }}
                                    onMouseEnter={(e) => {
                                        if (!isActive) {
                                            e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                        }
                                    }}
                                    onMouseLeave={(e) => {
                                        if (!isActive) {
                                            e.target.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                        }
                                    }}
                                >
                                    {/* User Info */}
                                    <div className="flex items-center gap-4 mb-4">
                                        <div
                                            className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg"
                                            style={{
                                                background: `linear-gradient(135deg, #8C00FF, #8C00FF)`,
                                                color: 'white',
                                                textShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
                                            }}
                                        >
                                            {user.name.charAt(0).toUpperCase()}
                                        </div>
                                        <div className="flex-1">
                                            <h3
                                                className="font-bold text-white text-lg"
                                                style={{
                                                    textShadow: isActive
                                                        ? '0 0 10px rgba(140, 0, 255, 0.8)'
                                                        : 'none',
                                                }}
                                            >
                                                {user.name}
                                            </h3>
                                            <p className="text-sm text-gray-400">'s favorite song is</p>
                                        </div>
                                        {isPlaying && (
                                            <div className="flex gap-1">
                                                <div className="w-1 h-4 rounded animate-pulse" style={{ animationDelay: '0s', backgroundColor: '#8C00FF' }}></div>
                                                <div className="w-1 h-6 rounded animate-pulse" style={{ animationDelay: '0.1s', backgroundColor: '#8C00FF' }}></div>
                                                <div className="w-1 h-4 rounded animate-pulse" style={{ animationDelay: '0.2s', backgroundColor: '#8C00FF' }}></div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Song Info */}
                                    <div className="flex items-center gap-4 mb-3">
                                        {song.image_url && (
                                            <img
                                                src={song.image_url}
                                                alt={song.title}
                                                className={`w-20 h-20 rounded-lg object-cover border-2 transition-all duration-300 ${
                                                    isActive
                                                        ? 'scale-110'
                                                        : ''
                                                }`}
                                                style={{
                                                    borderColor: isActive ? '#8C00FF' : 'rgba(140, 0, 255, 0.3)',
                                                    boxShadow: isActive
                                                        ? '0 0 20px rgba(140, 0, 255, 0.3)'
                                                        : 'none',
                                                }}
                                            />
                                        )}
                                        <div className="flex-1 min-w-0">
                                            <h4
                                                className="font-bold text-white text-base mb-1 truncate"
                                                style={{
                                                    textShadow: isActive
                                                        ? '0 0 10px rgba(140, 0, 255, 0.8)'
                                                        : 'none',
                                                }}
                                            >
                                                {song.title}
                                            </h4>
                                            <p className="text-sm text-gray-300 truncate">{song.artist}</p>
                                            {song.album && (
                                                <p className="text-xs text-gray-500 truncate">{song.album}</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Favorite Song Note */}
                                    {user.favoriteSongNote && (
                                        <div 
                                            className="mt-3 pt-3 border-t"
                                            style={{
                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                            }}
                                        >
                                            <p className="text-xs text-gray-400 italic">
                                                "{user.favoriteSongNote}"
                                            </p>
                                        </div>
                                    )}

                                    {/* Audio Preview with Overlay or Spotify Link */}
                                    {song.preview_url && !previewFailed[user.id] ? (
                                        <div 
                                            className="mt-3 pt-3 border-t"
                                            style={{
                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                            }}
                                        >
                                            {/* Glassmorphism Overlay with Custom Player */}
                                            <div 
                                                className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border p-3 transition-all"
                                                style={{
                                                    borderColor: 'rgba(140, 0, 255, 0.3)',
                                                }}
                                                onMouseEnter={(e) => {
                                                    e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                                }}
                                                onMouseLeave={(e) => {
                                                    e.target.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                                }}
                                            >
                                                {/* Play/Pause Indicator and Progress */}
                                                <div className="flex items-center gap-3">
                                                    {/* Play/Pause Icon */}
                                                    <div 
                                                        className="flex-shrink-0 w-8 h-8 rounded-full border flex items-center justify-center"
                                                        style={{
                                                            backgroundColor: 'rgba(140, 0, 255, 0.1)',
                                                            borderColor: 'rgba(140, 0, 255, 0.5)',
                                                            color: '#8C00FF',
                                                        }}
                                                    >
                                                        {isPlaying ? (
                                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                                                            </svg>
                                                        ) : (
                                                            <svg className="w-4 h-4 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                                                <path d="M8 5v14l11-7z"/>
                                                            </svg>
                                                        )}
                                                    </div>
                                                    
                                                    {/* Progress Bar */}
                                                    <div className="flex-1">
                                                        <div 
                                                            className="h-1.5 bg-black/50 rounded-full overflow-hidden border"
                                                            style={{
                                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                                            }}
                                                        >
                                                            <div 
                                                                className="h-full transition-all duration-100 shadow-sm"
                                                                style={{ 
                                                                    width: `${progress || 0}%`,
                                                                    background: `linear-gradient(to right, #8C00FF, #8C00FF)`,
                                                                    boxShadow: '0 0 20px rgba(140, 0, 255, 0.3)',
                                                                }}
                                                            />
                                                        </div>
                                                        <p className="text-xs text-gray-400 mt-1 text-center">
                                                            {isPlaying ? 'Playing...' : 'Hover or click to play'}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ) : (song.preview_url && previewFailed) || (song.external_url || song.api_id) ? (
                                        <div 
                                            className="mt-3 pt-3 border-t"
                                            style={{
                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                            }}
                                        >
                                            {/* Fallback: Spotify Embed */}
                                            {song.external_url || song.api_id ? (
                                                <div 
                                                    className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border p-3 transition-all"
                                                    style={{
                                                        borderColor: 'rgba(140, 0, 255, 0.3)',
                                                    }}
                                                    onMouseEnter={(e) => {
                                                        e.target.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.target.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                                    }}
                                                >
                                                    <p className="text-xs text-gray-400 mb-2 text-center">
                                                        {previewFailed ? 'Preview unavailable - Using Spotify player' : 'Preview not available'}
                                                    </p>
                                                    <div className="rounded-lg overflow-hidden">
                                                        <Spotify
                                                            link={song.external_url || `https://open.spotify.com/track/${song.api_id}`}
                                                            width="100%"
                                                            height="152"
                                                        />
                                                    </div>
                                                </div>
                                            ) : (
                                                <div 
                                                    className="mt-3 pt-3 border-t"
                                                    style={{
                                                        borderColor: 'rgba(140, 0, 255, 0.3)',
                                                    }}
                                                >
                                                    <p className="text-xs text-gray-500 mb-2 text-center">
                                                        Preview not available
                                                    </p>
                                                    <a
                                                        href={song.external_url || `https://open.spotify.com/track/${song.api_id}`}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="block text-center transition-colors text-sm"
                                                        style={{
                                                            color: '#8C00FF',
                                                        }}
                                                        onMouseEnter={(e) => {
                                                            e.target.style.color = 'rgba(140, 0, 255, 0.5)';
                                                        }}
                                                        onMouseLeave={(e) => {
                                                            e.target.style.color = '#8C00FF';
                                                        }}
                                                    >
                                                        Listen on Spotify →
                                                    </a>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div 
                                            className="mt-3 pt-3 border-t"
                                            style={{
                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                            }}
                                        >
                                            <p className="text-xs text-gray-500 text-center">
                                                No preview available
                                            </p>
                                        </div>
                                    )}
                                </div>
            </div>
        </div>
    );
}


