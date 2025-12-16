import { useState, useEffect, useRef } from 'react';
import useAlbumArtColors from '@/Hooks/useAlbumArtColors';
import { Spotify } from 'react-spotify-embed';

export default function CoverFlowCarousel({ songs = [], onSongClick, onIndexChange }) {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [startX, setStartX] = useState(0);
    const [scrollLeft, setScrollLeft] = useState(0);
    const carouselRef = useRef(null);

    // Color helpers
    const toRgba = (rgbString, alpha, fallback = 'rgba(140,0,255,0.6)') => {
        if (!rgbString) return fallback;
        const match = rgbString.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) return fallback;
        const [, r, g, b] = match;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    const boostColor = (rgbString, boost = 1.15) => {
        const m = rgbString?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!m) return rgbString || 'rgb(120,120,120)';
        let [r, g, b] = m.slice(1).map(Number);
        
        // Convert to HSL for better manipulation
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        } else {
            h = s = 0;
        }
        
        // Boost saturation slightly and adjust lightness
        s = Math.min(0.9, s * 1.1);
        l = Math.min(0.85, l * boost);
        
        // Convert back to RGB
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        
        let newR, newG, newB;
        if (s === 0) {
            newR = newG = newB = l;
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            newR = hue2rgb(p, q, h + 1/3);
            newG = hue2rgb(p, q, h);
            newB = hue2rgb(p, q, h - 1/3);
        }
        
        return `rgb(${Math.round(newR * 255)}, ${Math.round(newG * 255)}, ${Math.round(newB * 255)})`;
    };
    const pickGlowColor = (palette = []) => {
        const isTooBright = (rgbStr) => {
            const m = rgbStr?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
            if (!m) return false;
            const vals = m.slice(1).map(Number);
            const avg = (vals[0] + vals[1] + vals[2]) / 3;
            return avg > 200;
        };
        let candidate = palette[0];
        if (isTooBright(candidate) && palette[1] && !isTooBright(palette[1])) candidate = palette[1];
        else if (isTooBright(candidate) && palette[2]) candidate = palette[2];
        if (!candidate) candidate = 'rgb(140, 0, 255)';
        return boostColor(candidate, 1.05);
    };

    const activeSong = songs[currentIndex] || null;
    const { colors: activeColors } = useAlbumArtColors(activeSong?.image_url || null, 3);
    const activeGlow = pickGlowColor(activeColors);

    // Reset index when songs change
    useEffect(() => {
        if (songs.length > 0) {
            setCurrentIndex(0);
        }
    }, [songs.length]);

    // Notify parent of index changes
    useEffect(() => {
        if (onIndexChange && songs[currentIndex]) {
            onIndexChange(currentIndex, songs[currentIndex]);
        }
    }, [currentIndex, songs, onIndexChange]);

    // Handle mouse/touch drag
    const handleMouseDown = (e) => {
        setIsDragging(true);
        setStartX(e.pageX - carouselRef.current.offsetLeft);
        setScrollLeft(currentIndex);
    };

    const handleMouseMove = (e) => {
        if (!isDragging) return;
        e.preventDefault();
        const x = e.pageX - carouselRef.current.offsetLeft;
        const walk = (x - startX) * 2; // Scroll speed
        const newIndex = Math.max(0, Math.min(songs.length - 1, Math.round(scrollLeft - walk / 100)));
        setCurrentIndex(newIndex);
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    // Handle touch events
    const handleTouchStart = (e) => {
        setIsDragging(true);
        setStartX(e.touches[0].pageX - carouselRef.current.offsetLeft);
        setScrollLeft(currentIndex);
    };

    const handleTouchMove = (e) => {
        if (!isDragging) return;
        const x = e.touches[0].pageX - carouselRef.current.offsetLeft;
        const walk = (x - startX) * 2;
        const newIndex = Math.max(0, Math.min(songs.length - 1, Math.round(scrollLeft - walk / 100)));
        setCurrentIndex(newIndex);
    };

    const handleTouchEnd = () => {
        setIsDragging(false);
    };

    // Handle click navigation
    const handlePrev = () => {
        setCurrentIndex((prev) => Math.max(0, prev - 1));
    };

    const handleNext = () => {
        setCurrentIndex((prev) => Math.min(songs.length - 1, prev + 1));
    };

    // Handle song click
    const handleSongClick = (song, index) => {
        if (index === currentIndex && onSongClick) {
            onSongClick(song);
        } else {
            setCurrentIndex(index);
        }
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyPress = (e) => {
            if (e.key === 'ArrowLeft') {
                handlePrev();
            } else if (e.key === 'ArrowRight') {
                handleNext();
            }
        };

        window.addEventListener('keydown', handleKeyPress);
        return () => window.removeEventListener('keydown', handleKeyPress);
    }, [currentIndex, songs.length]);

    // Update currentIndex if it's out of bounds
    useEffect(() => {
        if (currentIndex >= songs.length && songs.length > 0) {
            setCurrentIndex(songs.length - 1);
        }
    }, [songs.length, currentIndex]);

    // Debug: Log songs to see what we're receiving
    useEffect(() => {
        console.log('CoverFlowCarousel - Songs received:', songs);
        console.log('CoverFlowCarousel - Songs count:', songs.length);
        if (songs.length > 0) {
            console.log('CoverFlowCarousel - First song:', songs[0]);
        }
    }, [songs]);

    if (!songs || songs.length === 0) {
        return (
            <div className="text-center py-16 text-gray-400">
                <p className="text-lg font-bold">No songs to display</p>
            </div>
        );
    }

    // Calculate positions for each card
    const getCardStyle = (index) => {
        const distance = index - currentIndex;
        const absDistance = Math.abs(distance);
        
        // Base transform values
        let translateX = distance * 180; // Horizontal spacing
        let translateZ = -absDistance * 100; // Depth (further back)
        let rotateY = distance * 25; // Rotation angle
        let scale = 1 - absDistance * 0.15; // Scale down based on distance
        let opacity = 1 - absDistance * 0.3; // Fade based on distance
        
        // Clamp values
        scale = Math.max(0.4, Math.min(1, scale));
        opacity = Math.max(0.3, Math.min(1, opacity));
        
        // Center card is larger and brighter
        if (distance === 0) {
            scale = 1.2;
            opacity = 1;
        }

        return {
            transform: `perspective(1000px) translateX(${translateX}px) translateZ(${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
            opacity: opacity,
            zIndex: songs.length - absDistance,
        };
    };

    return (
            <div className="relative w-full h-[400px] overflow-hidden">
            {/* Carousel Container */}
            <div
                ref={carouselRef}
                className="relative w-full h-full"
                style={{
                    perspective: '1200px',
                    perspectiveOrigin: '50% 50%',
                }}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleTouchStart}
                onTouchMove={handleTouchMove}
                onTouchEnd={handleTouchEnd}
            >
                {/* 3D Container */}
                <div
                    className="absolute top-1/2 left-1/2"
                    style={{
                        transform: 'translate(-50%, -50%)',
                        transformStyle: 'preserve-3d',
                        width: '100%',
                        height: '100%',
                    }}
                >
                    {songs.map((song, index) => {
                        const cardStyle = getCardStyle(index);
                        const isActive = index === currentIndex;

                        return (
                            <div
                                key={song.id}
                                className="absolute cursor-pointer transition-all duration-300 ease-out"
                                style={{
                                    ...cardStyle,
                                    left: '50%',
                                    top: '50%',
                                    marginLeft: '-100px', // Half of card width
                                    marginTop: '-100px', // Half of card height
                                    willChange: 'transform',
                                }}
                                onClick={() => handleSongClick(song, index)}
                            >
                                <div
                                    className={`relative w-[200px] h-[200px] rounded-lg overflow-hidden border-2 transition-all duration-300`}
                                    style={{
                                        transformStyle: 'preserve-3d',
                                        backfaceVisibility: 'hidden',
                                        borderColor: isActive ? toRgba(activeGlow, 0.85, 'rgba(140,0,255,0.8)') : 'rgba(140,0,255,0.35)',
                                        boxShadow: isActive
                                            ? `0 0 32px ${toRgba(activeGlow, 0.45, 'rgba(140,0,255,0.45)')}, 0 0 64px ${toRgba(activeGlow, 0.32, 'rgba(140,0,255,0.32)')}`
                                            : `0 0 12px ${toRgba(activeGlow, 0.2, 'rgba(140,0,255,0.25)')}`,
                                        animation: isActive ? 'likedPulse 7s ease-in-out infinite' : undefined,
                                    }}
                                >
                                    {song.image_url ? (
                                        <div className="w-full h-full overflow-hidden">
                                            <img
                                                src={song.image_url}
                                                alt={song.title}
                                                className="w-full h-full object-cover object-center"
                                                style={{
                                                    maxWidth: '100%',
                                                    maxHeight: '100%',
                                                    transform: isActive ? 'scale(1.02)' : 'scale(1.0)',
                                                    transition: 'transform 300ms ease',
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div className="w-full h-full bg-gradient-to-br from-[#8C00FF]/20 to-[#A033FF]/20 flex items-center justify-center">
                                            <div className="text-center p-4">
                                                <div className="text-4xl mb-2">🎵</div>
                                                <p className="text-white text-xs font-bold truncate">{song.title}</p>
                                            </div>
                                        </div>
                                    )}
                                    
                                    {/* Overlay with song info */}
                                    <div
                                        className={`absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent p-3 flex flex-col justify-end transition-opacity duration-300 ${
                                            isActive ? 'opacity-100' : 'opacity-0'
                                        }`}
                                        style={{
                                            maxHeight: '100%',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <div className="space-y-0.5">
                                            <h4
                                                className="text-white font-bold text-sm mb-1 truncate leading-tight"
                                                style={{
                                                    textShadow: `
                                                        0 0 10px rgba(140, 0, 255, 0.8),
                                                        0 0 20px rgba(140, 0, 255, 0.6)
                                                    `,
                                                }}
                                                title={song.title}
                                            >
                                                {song.title}
                                            </h4>
                                            <p 
                                                className="text-gray-300 text-xs truncate leading-tight" 
                                                title={song.artist}
                                            >
                                                {song.artist}
                                            </p>
                                            {song.album && (
                                                <p 
                                                    className="text-gray-400 text-[10px] truncate leading-tight" 
                                                    title={song.album}
                                                >
                                                    {song.album}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Active indicator glow */}
                                    {isActive && (
                                        <div className="absolute inset-0 pointer-events-none">
                                            <div
                                                className="absolute inset-0 animate-pulse"
                                                style={{
                                                    background: `radial-gradient(circle at 50% 60%, ${toRgba(activeGlow, 0.32, 'rgba(140,0,255,0.3)')}, transparent 70%)`,
                                                    mixBlendMode: 'screen',
                                                }}
                                            ></div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Navigation Arrows */}
            {songs.length > 1 && (
                <>
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className={`absolute left-4 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-black/70 border-2 border-[#8C00FF]/50 flex items-center justify-center transition-all duration-300 ${
                            currentIndex === 0
                                ? 'opacity-30 cursor-not-allowed'
                                : 'opacity-100 hover:bg-[#8C00FF]/20 hover:border-[#8C00FF] hover:scale-110'
                        }`}
                        style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.6)
                            `,
                        }}
                    >
                        <svg
                            className="w-6 h-6 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M15 19l-7-7 7-7"
                            />
                        </svg>
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={currentIndex === songs.length - 1}
                        className={`absolute right-4 top-1/2 -translate-y-1/2 z-50 w-12 h-12 rounded-full bg-black/70 border-2 border-[#8C00FF]/50 flex items-center justify-center transition-all duration-300 ${
                            currentIndex === songs.length - 1
                                ? 'opacity-30 cursor-not-allowed'
                                : 'opacity-100 hover:bg-[#8C00FF]/20 hover:border-[#8C00FF] hover:scale-110'
                        }`}
                        style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.6)
                            `,
                        }}
                    >
                        <svg
                            className="w-6 h-6 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M9 5l7 7-7 7"
                            />
                        </svg>
                    </button>
                </>
            )}

            {/* Indicator Dots */}
            {songs.length > 1 && (
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-50">
                    {songs.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => setCurrentIndex(index)}
                            className={`w-2 h-2 rounded-full transition-all duration-300 ${
                                index === currentIndex
                                    ? ''
                                    : 'bg-[#8C00FF]/30 hover:bg-[#8C00FF]/50'
                            }`}
                            style={
                                index === currentIndex
                                    ? {
                                          backgroundColor: toRgba(activeGlow, 0.9, 'rgba(140,0,255,0.9)'),
                                          width: '32px',
                                          boxShadow: `0 0 10px ${toRgba(activeGlow, 0.7, 'rgba(140,0,255,0.8)')}`,
                                      }
                                    : undefined
                            }
                        />
                    ))}
                </div>
            )}

        </div>
    );
}

// Song Info Component (separate to avoid overflow issues)
export function CoverFlowSongInfo({ song, onRemove }) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [progress, setProgress] = useState(0);
    const [previewFailed, setPreviewFailed] = useState(false);
    const [isEmbedPlaying, setIsEmbedPlaying] = useState(false);
    const audioRef = useRef(null);
    const { colors: albumColors } = useAlbumArtColors(song?.image_url || null, 3);

    // Preview settings - start at 5 seconds, play for 15 seconds
    const PREVIEW_START = 5;
    const PREVIEW_DURATION = 15;

    // Color helpers
    const toRgba = (rgbString, alpha, fallback = 'rgba(140,0,255,0.6)') => {
        if (!rgbString) return fallback;
        const match = rgbString.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) return fallback;
        const [, r, g, b] = match;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };
    const boostColor = (rgbString, boost = 1.15) => {
        const m = rgbString?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!m) return rgbString || 'rgb(120,120,120)';
        let [r, g, b] = m.slice(1).map(Number);
        
        // Convert to HSL for better manipulation
        r /= 255; g /= 255; b /= 255;
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        let h, s, l = (max + min) / 2;
        
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
                case g: h = ((b - r) / d + 2) / 6; break;
                case b: h = ((r - g) / d + 4) / 6; break;
            }
        } else {
            h = s = 0;
        }
        
        // Boost saturation slightly and adjust lightness
        s = Math.min(0.9, s * 1.1);
        l = Math.min(0.85, l * boost);
        
        // Convert back to RGB
        const hue2rgb = (p, q, t) => {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        
        let newR, newG, newB;
        if (s === 0) {
            newR = newG = newB = l;
        } else {
            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            newR = hue2rgb(p, q, h + 1/3);
            newG = hue2rgb(p, q, h);
            newB = hue2rgb(p, q, h - 1/3);
        }
        
        return `rgb(${Math.round(newR * 255)}, ${Math.round(newG * 255)}, ${Math.round(newB * 255)})`;
    };
    const pickGlowColor = (palette = []) => {
        const isTooBright = (rgbStr) => {
            const m = rgbStr?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
            if (!m) return false;
            const vals = m.slice(1).map(Number);
            const avg = (vals[0] + vals[1] + vals[2]) / 3;
            return avg > 200;
        };
        let candidate = palette[0];
        if (isTooBright(candidate) && palette[1] && !isTooBright(palette[1])) candidate = palette[1];
        else if (isTooBright(candidate) && palette[2]) candidate = palette[2];
        if (!candidate) candidate = 'rgb(140, 0, 255)';
        return boostColor(candidate, 1.05);
    };

    // Audio playback handlers
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;

        const updateProgress = () => {
            if (audio.duration) {
                const progressPercent = (audio.currentTime / PREVIEW_DURATION) * 100;
                setProgress(Math.min(100, progressPercent));
                setCurrentTime(audio.currentTime);
            }
        };

        const handleTimeUpdate = () => {
            updateProgress();
            // Stop at PREVIEW_START + PREVIEW_DURATION
            if (audio.currentTime >= PREVIEW_START + PREVIEW_DURATION) {
                audio.pause();
                setIsPlaying(false);
                audio.currentTime = PREVIEW_START;
            }
        };

        const handleError = () => {
            setPreviewFailed(true);
            setIsPlaying(false);
        };

        const handleEnded = () => {
            setIsPlaying(false);
            audio.currentTime = PREVIEW_START;
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('error', handleError);
        audio.addEventListener('ended', handleEnded);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('error', handleError);
            audio.removeEventListener('ended', handleEnded);
        };
    }, [song]);

    const handlePlayPause = () => {
        const audio = audioRef.current;
        if (!audio) return;

        if (isPlaying) {
            audio.pause();
            setIsPlaying(false);
        } else {
            // Ensure we start at PREVIEW_START
            if (audio.currentTime < PREVIEW_START || audio.currentTime >= PREVIEW_START + PREVIEW_DURATION) {
                audio.currentTime = PREVIEW_START;
            }
            audio.play().catch((error) => {
                console.error('Error playing audio:', error);
                setPreviewFailed(true);
            });
            setIsPlaying(true);
        }
    };

    const handleEmbedPlayStart = () => {
        setIsEmbedPlaying(true);
        // Heuristic: assume playing after a short delay
        setTimeout(() => setIsEmbedPlaying(true), 500);
    };

    if (!song) return null;
    
    return (
        <div className="w-full text-center mt-4 pt-4">
            <h3
                className="text-xl font-bold text-white mb-1 px-4 break-words"
                style={{
                    textShadow: `
                        0 0 10px rgba(140, 0, 255, 0.8),
                        0 0 20px rgba(140, 0, 255, 0.6),
                        0 0 30px rgba(140, 0, 255, 0.4)
                    `,
                }}
            >
                {song.title}
            </h3>
            <p 
                className="text-gray-300 font-bold px-4 break-words"
                style={{
                    textShadow: `
                        0 0 10px rgba(140, 0, 255, 0.8),
                        0 0 20px rgba(140, 0, 255, 0.6)
                    `,
                }}
            >
                {song.artist}
            </p>
            {song.album && (
                <p 
                    className="text-gray-400 text-sm px-4 break-words"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.6)
                        `,
                    }}
                >
                    {song.album}
                </p>
            )}

            {/* Playback: Preview URL or Embed */}
            {song.preview_url && !previewFailed ? (
                <div className="mt-4 relative group">
                    {/* Hidden audio element */}
                    <audio
                        ref={audioRef}
                        src={song.preview_url}
                        preload="auto"
                        crossOrigin="anonymous"
                        className="hidden"
                    />

                    {/* Glassmorphism Overlay with Custom Player */}
                    <div className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border-2 border-[#8C00FF]/40 p-4 hover:border-[#8C00FF]/60 transition-all shadow-lg shadow-[#8C00FF]/20">
                        {/* Custom Play/Pause Button */}
                        <div className="flex items-center gap-4 mb-3">
                            <button
                                onClick={handlePlayPause}
                                className="flex-shrink-0 w-12 h-12 rounded-full bg-[#8C00FF]/30 hover:bg-[#8C00FF]/50 border-2 border-[#8C00FF]/50 flex items-center justify-center transition-all hover:scale-110 hover:shadow-lg hover:shadow-[#8C00FF]/50"
                            >
                                {isPlaying ? (
                                    <svg className="w-6 h-6 text-[#8C00FF]" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                                    </svg>
                                ) : (
                                    <svg className="w-6 h-6 text-[#8C00FF] ml-1" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z"/>
                                    </svg>
                                )}
                            </button>
                            
                            {/* Progress Bar */}
                            <div className="flex-1">
                                <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-[#8C00FF]/20">
                                    <div 
                                        className="h-full bg-gradient-to-r from-[#8C00FF] to-[#A033FF] transition-all duration-100 shadow-lg shadow-[#8C00FF]/50"
                                        style={{ width: `${progress}%` }}
                                    />
                                </div>
                                <div className="flex justify-between mt-1 text-xs text-gray-400">
                                    <span>{Math.floor(currentTime)}s</span>
                                    <span>{PREVIEW_DURATION}s preview</span>
                                </div>
                            </div>
                        </div>

                        {/* Info Text */}
                        <p className="text-xs text-gray-400 text-center mt-2">
                            {isPlaying ? 'Playing preview...' : 'Click to play 15-second preview'}
                        </p>
                    </div>
                </div>
            ) : (song.preview_url && previewFailed) || (song.external_url || song.api_id) ? (
                <div className="mt-4">
                    {/* Fallback: Spotify Embed */}
                    {song.external_url || song.api_id ? (
                        <div 
                            className={`relative backdrop-blur-md rounded-lg border-2 p-4 hover:border-[#8C00FF]/60 transition-all shadow-lg ${albumColors.length > 0 ? 'album-gradient-animated album-hue-animated' : ''}`}
                            style={
                                albumColors.length > 0
                                    ? {
                                          background: `linear-gradient(135deg, ${toRgba(boostColor(albumColors[0]), 0.55)}, ${toRgba(boostColor(albumColors[1]), 0.4)}, ${toRgba(boostColor(albumColors[2]), 0.28)}, rgba(0, 0, 0, 0.7))`,
                                          backgroundSize: '200% 200%',
                                          borderColor: toRgba(pickGlowColor(albumColors), 0.7, 'rgba(140,0,255,0.4)'),
                                          boxShadow: (isPlaying || isEmbedPlaying)
                                              ? `0 0 22px ${toRgba(pickGlowColor(albumColors), 0.35, 'rgba(140,0,255,0.3)')}`
                                              : `0 0 12px ${toRgba(pickGlowColor(albumColors), 0.18, 'rgba(140,0,255,0.18)')}`,
                                      }
                                    : {
                                          background: 'linear-gradient(135deg, rgba(0, 0, 0, 0.6), rgba(0, 0, 0, 0.8))',
                                          borderColor: 'rgba(140,0,255,0.4)',
                                      }
                            }
                            onClick={handleEmbedPlayStart}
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
                        <div className="mt-4">
                            <p className="text-xs text-gray-500 mb-2 text-center">
                                Preview not available
                            </p>
                            <a
                                href={song.external_url || `https://open.spotify.com/track/${song.api_id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block text-center text-[#8C00FF] hover:text-[#A033FF] transition-colors"
                            >
                                Listen on Spotify →
                            </a>
                        </div>
                    )}
                </div>
            ) : (
                <div className="mt-4 p-3 bg-gray-900/50 rounded border border-gray-700">
                    <p className="text-sm text-gray-400 text-center">
                        ⚠️ No preview or Spotify link available for this song
                    </p>
                </div>
            )}

            {onRemove && (
                <div className="mt-4">
                    <button
                        type="button"
                        onClick={onRemove}
                        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-md transition-all duration-300 shadow-[0_0_10px_rgba(220,38,38,0.5)] hover:shadow-[0_0_20px_rgba(220,38,38,0.7)]"
                        style={{
                            textShadow: `
                                0 0 10px rgba(255, 255, 255, 0.8),
                                0 0 20px rgba(255, 255, 255, 0.6)
                            `,
                        }}
                    >
                        Remove from Liked Songs
                    </button>
                </div>
            )}
        </div>
    );
}

