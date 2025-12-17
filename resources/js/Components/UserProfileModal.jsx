import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import Modal from '@/Components/Modal';
import { Spotify } from 'react-spotify-embed';
import CoverFlowCarousel, { CoverFlowSongInfo } from '@/Components/CoverFlowCarousel';
import useAlbumArtColors from '@/Hooks/useAlbumArtColors';

export default function UserProfileModal({ userId, isOpen, onClose, onUserLiked, onUserUnliked }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [isLiked, setIsLiked] = useState(false);
    const [isLiking, setIsLiking] = useState(false);
    const [currentCarouselSong, setCurrentCarouselSong] = useState(null);

    // Color extraction
    const favoriteColorsRaw = useAlbumArtColors(user?.favoriteSong?.image_url || null, 3).colors;
    const likedColorsRaw = useAlbumArtColors(currentCarouselSong?.image_url || null, 3).colors;
    
    // State for smooth color transitions
    const [displayedFavoriteColors, setDisplayedFavoriteColors] = useState([]);
    const [displayedLikedColors, setDisplayedLikedColors] = useState([]);
    const previousFavoriteColorsRef = useRef([]);
    const previousLikedColorsRef = useRef([]);

    // Color processing helpers
    const toRgba = (rgbString, alpha, fallback = null) => {
        if (!rgbString) {
            // Use CSS variable as fallback
            if (fallback) return fallback;
            if (typeof window !== 'undefined' && document && document.documentElement) {
                try {
                    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim() || '#8C00FF';
                    const hex = primaryColor.replace('#', '');
                    const r = parseInt(hex.substr(0, 2), 16);
                    const g = parseInt(hex.substr(2, 2), 16);
                    const b = parseInt(hex.substr(4, 2), 16);
                    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
                } catch (e) {
                    return `rgba(140, 0, 255, ${alpha})`;
                }
            }
            return `rgba(140, 0, 255, ${alpha})`;
        }
        const match = rgbString.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) {
            if (fallback) return fallback;
            if (typeof window !== 'undefined' && document && document.documentElement) {
                try {
                    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim() || '#8C00FF';
                    const hex = primaryColor.replace('#', '');
                    const r = parseInt(hex.substr(0, 2), 16);
                    const g = parseInt(hex.substr(2, 2), 16);
                    const b = parseInt(hex.substr(4, 2), 16);
                    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
                } catch (e) {
                    return `rgba(140, 0, 255, ${alpha})`;
                }
            }
            return `rgba(140, 0, 255, ${alpha})`;
        }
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
        if (!candidate) {
            // Use CSS variable for default purple
            if (typeof window !== 'undefined' && document && document.documentElement) {
                try {
                    const primaryColor = getComputedStyle(document.documentElement).getPropertyValue('--primary-color').trim();
                    if (primaryColor) {
                        // Convert hex to rgb if needed
                        const hex = primaryColor.replace('#', '');
                        const r = parseInt(hex.substr(0, 2), 16);
                        const g = parseInt(hex.substr(2, 2), 16);
                        const b = parseInt(hex.substr(4, 2), 16);
                        candidate = `rgb(${r}, ${g}, ${b})`;
                    } else {
                        candidate = 'rgb(140, 0, 255)';
                    }
                } catch (e) {
                    candidate = 'rgb(140, 0, 255)';
                }
            } else {
                candidate = 'rgb(140, 0, 255)';
            }
        }
        return boostColor(candidate, 1.05);
    };

    // Smooth color transition for favorite song
    useEffect(() => {
        if (favoriteColorsRaw.length > 0) {
            if (previousFavoriteColorsRef.current.length > 0) {
                const duration = 1200;
                const startTime = performance.now();
                let animationFrameId = null;

                const interpolateColor = (startColor, endColor, progress) => {
                    const startMatch = startColor.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
                    const endMatch = endColor.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
                    
                    if (!startMatch || !endMatch) return endColor;
                    
                    const startR = parseInt(startMatch[1]);
                    const startG = parseInt(startMatch[2]);
                    const startB = parseInt(startMatch[3]);
                    const endR = parseInt(endMatch[1]);
                    const endG = parseInt(endMatch[2]);
                    const endB = parseInt(endMatch[3]);
                    
                    const easedProgress = progress < 0.5 
                        ? 2 * progress * progress 
                        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
                    
                    const r = Math.round(startR + (endR - startR) * easedProgress);
                    const g = Math.round(startG + (endG - startG) * easedProgress);
                    const b = Math.round(startB + (endB - startB) * easedProgress);
                    
                    return `rgb(${r}, ${g}, ${b})`;
                };

                const animate = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(1, elapsed / duration);
                    
                    const interpolated = favoriteColorsRaw.map((newColor, index) => {
                        const oldColor = previousFavoriteColorsRef.current[index] || newColor;
                        return interpolateColor(oldColor, newColor, progress);
                    });
                    
                    setDisplayedFavoriteColors(interpolated);
                    
                    if (progress < 1) {
                        animationFrameId = requestAnimationFrame(animate);
                    } else {
                        setDisplayedFavoriteColors(favoriteColorsRaw);
                        previousFavoriteColorsRef.current = favoriteColorsRaw;
                    }
                };

                animationFrameId = requestAnimationFrame(animate);
                
                return () => {
                    if (animationFrameId) {
                        cancelAnimationFrame(animationFrameId);
                    }
                };
            } else {
                setDisplayedFavoriteColors(favoriteColorsRaw);
                previousFavoriteColorsRef.current = favoriteColorsRaw;
            }
        } else {
            setDisplayedFavoriteColors([]);
            previousFavoriteColorsRef.current = [];
        }
    }, [favoriteColorsRaw]);

    // Smooth color transition for liked songs
    useEffect(() => {
        if (likedColorsRaw.length > 0) {
            if (previousLikedColorsRef.current.length > 0) {
                const duration = 1200;
                const startTime = performance.now();
                let animationFrameId = null;

                const interpolateColor = (startColor, endColor, progress) => {
                    const startMatch = startColor.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
                    const endMatch = endColor.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
                    
                    if (!startMatch || !endMatch) return endColor;
                    
                    const startR = parseInt(startMatch[1]);
                    const startG = parseInt(startMatch[2]);
                    const startB = parseInt(startMatch[3]);
                    const endR = parseInt(endMatch[1]);
                    const endG = parseInt(endMatch[2]);
                    const endB = parseInt(endMatch[3]);
                    
                    const easedProgress = progress < 0.5 
                        ? 2 * progress * progress 
                        : 1 - Math.pow(-2 * progress + 2, 2) / 2;
                    
                    const r = Math.round(startR + (endR - startR) * easedProgress);
                    const g = Math.round(startG + (endG - startG) * easedProgress);
                    const b = Math.round(startB + (endB - startB) * easedProgress);
                    
                    return `rgb(${r}, ${g}, ${b})`;
                };

                const animate = (currentTime) => {
                    const elapsed = currentTime - startTime;
                    const progress = Math.min(1, elapsed / duration);
                    
                    const interpolated = likedColorsRaw.map((newColor, index) => {
                        const oldColor = previousLikedColorsRef.current[index] || newColor;
                        return interpolateColor(oldColor, newColor, progress);
                    });
                    
                    setDisplayedLikedColors(interpolated);
                    
                    if (progress < 1) {
                        animationFrameId = requestAnimationFrame(animate);
                    } else {
                        setDisplayedLikedColors(likedColorsRaw);
                        previousLikedColorsRef.current = likedColorsRaw;
                    }
                };

                animationFrameId = requestAnimationFrame(animate);
                
                return () => {
                    if (animationFrameId) {
                        cancelAnimationFrame(animationFrameId);
                    }
                };
            } else {
                setDisplayedLikedColors(likedColorsRaw);
                previousLikedColorsRef.current = likedColorsRaw;
            }
        } else {
            setDisplayedLikedColors([]);
            previousLikedColorsRef.current = [];
        }
    }, [likedColorsRaw]);

    useEffect(() => {
        if (isOpen && userId) {
            fetchUserProfile();
        } else {
            setUser(null);
            setError(null);
        }
    }, [isOpen, userId]);

    const fetchUserProfile = async () => {
        setLoading(true);
        setError(null);
        
        try {
            const response = await axios.get(route('users.show', userId));
            setUser(response.data.user);
            // Check if user is liked
            if (response.data.isLiked !== undefined) {
                setIsLiked(response.data.isLiked);
            }
            // Initialize carousel song
            if (response.data.user?.likedSongs?.length > 0) {
                setCurrentCarouselSong(response.data.user.likedSongs[0]);
            }
        } catch (err) {
            console.error('Error fetching user profile:', err);
            setError('Failed to load user profile');
        } finally {
            setLoading(false);
        }
    };

    const handleLikeUser = async () => {
        if (isLiking) return;
        
        setIsLiking(true);
        try {
            if (isLiked) {
                const response = await axios.post(route('users.unlike', userId));
                setIsLiked(false);
                // Notify parent component to remove user from liked users list
                if (onUserUnliked && response.data.userId) {
                    onUserUnliked(response.data.userId);
                }
            } else {
                const response = await axios.post(route('users.like', userId));
                setIsLiked(true);
                // Notify parent component to add user to liked users list
                if (onUserLiked && response.data.user) {
                    onUserLiked(response.data.user);
                }
            }
        } catch (err) {
            console.error('Error liking/unliking user:', err);
        } finally {
            setIsLiking(false);
        }
    };

    if (!isOpen) return null;

    return (
        <Modal show={isOpen} onClose={onClose}>
            <div className="p-6 flex flex-col max-h-[90vh]">
                {loading && (
                    <div className="text-center py-8">
                        <div className="text-white font-bold" style={{
                            textShadow: `
                                0 0 10px rgba(140, 0, 255, 0.8),
                                0 0 20px rgba(140, 0, 255, 0.8),
                                0 0 30px rgba(140, 0, 255, 0.8)
                            `,
                        }}>
                            Loading...
                        </div>
                    </div>
                )}

                {error && (
                    <div className="text-center py-8">
                        <p className="text-red-400">{error}</p>
                    </div>
                )}

                {user && !loading && (
                    <>
                        {/* User Header - Fixed at top */}
                        <div 
                            className="flex items-center gap-4 pb-4 border-b flex-shrink-0 transition-all duration-700"
                            style={{
                                borderColor: displayedFavoriteColors.length 
                                    ? toRgba(pickGlowColor(displayedFavoriteColors), 0.3)
                                    : 'rgba(140, 0, 255, 0.3)',
                            }}
                        >
                            <div
                                className="w-16 h-16 rounded-full flex items-center justify-center font-bold text-2xl flex-shrink-0 transition-all duration-700"
                                style={{
                                    background: displayedFavoriteColors.length > 0
                                        ? `linear-gradient(135deg, ${displayedFavoriteColors[0] || '#8C00FF'}, ${displayedFavoriteColors[1] || '#A033FF'})`
                                        : 'linear-gradient(135deg, #8C00FF, #A033FF)',
                                    color: 'white',
                                    textShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
                                    boxShadow: displayedFavoriteColors.length > 0
                                        ? `0 0 20px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.4)}`
                                        : '0 0 20px rgba(140, 0, 255, 0.3)',
                                }}
                            >
                                {user.name.charAt(0).toUpperCase()}
                            </div>
                            <div className="flex-1">
                                <div className="flex items-center gap-3">
                                    <h2 
                                        className="text-2xl font-bold text-white transition-all duration-700"
                                        style={{
                                            textShadow: displayedFavoriteColors.length > 0
                                                ? `
                                                    0 0 10px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.8, 'rgba(140, 0, 255, 0.8)')},
                                                    0 0 20px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.6, 'rgba(140, 0, 255, 0.8)')},
                                                    0 0 30px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.4, 'rgba(140, 0, 255, 0.8)')},
                                                    0 0 40px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.3, 'rgba(140, 0, 255, 0.8)')}
                                                `
                                                : `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.8),
                                                    0 0 30px rgba(140, 0, 255, 0.8),
                                                    0 0 40px rgba(140, 0, 255, 0.8)
                                                `,
                                        }}
                                    >
                                        {user.name}
                                    </h2>
                                    <button
                                        onClick={handleLikeUser}
                                        disabled={isLiking}
                                        className={`transition-all duration-300 ${
                                            isLiked 
                                                ? 'text-red-500 hover:text-red-400' 
                                                : 'text-gray-400 hover:text-red-500'
                                        } ${isLiking ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        style={{
                                            filter: isLiked ? 'drop-shadow(0 0 8px rgba(239, 68, 68, 0.8))' : 'none',
                                        }}
                                        title={isLiked ? 'Unlike user' : 'Like user'}
                                    >
                                        <svg 
                                            className="w-6 h-6" 
                                            fill={isLiked ? 'currentColor' : 'none'} 
                                            stroke="currentColor" 
                                            viewBox="0 0 24 24"
                                        >
                                            <path 
                                                strokeLinecap="round" 
                                                strokeLinejoin="round" 
                                                strokeWidth={2} 
                                                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" 
                                            />
                                        </svg>
                                    </button>
                                </div>
                                <p className="text-gray-400 text-sm">{user.email}</p>
                            </div>
                        </div>

                        {/* Scrollable Content */}
                        <div className="space-y-6 overflow-y-auto overflow-x-hidden flex-1 mt-6 modal-scrollbar">
                            {/* Favorite Song Section */}
                        {user.favoriteSong && (
                            <div
                                className="border-2 rounded-lg p-6 transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)]"
                                style={{
                                    borderColor: displayedFavoriteColors.length 
                                        ? toRgba(pickGlowColor(displayedFavoriteColors), 0.7)
                                        : 'rgba(140, 0, 255, 0.3)',
                                    background: displayedFavoriteColors.length
                                        ? `
                                            radial-gradient(circle at 20% 20%, ${toRgba(boostColor(displayedFavoriteColors[0] || 'rgb(140,0,255)', 1.1), 0.35)}, transparent 55%),
                                            radial-gradient(circle at 80% 25%, ${toRgba(boostColor(displayedFavoriteColors[1] || 'rgb(100,100,100)', 1.1), 0.30)}, transparent 55%),
                                            linear-gradient(135deg,
                                                ${toRgba(boostColor(displayedFavoriteColors[0] || 'rgb(140,0,255)', 1.1), 0.22)},
                                                ${toRgba(boostColor(displayedFavoriteColors[1] || 'rgb(120,80,120)', 1.1), 0.24)},
                                                ${toRgba(boostColor(displayedFavoriteColors[2] || 'rgb(80,80,80)', 1.1), 0.26)},
                                                rgba(0,0,0,0.7)
                                            )
                                          `
                                        : 'linear-gradient(135deg, rgba(12,12,12,0.9), rgba(28,28,28,0.85))',
                                    boxShadow: displayedFavoriteColors.length > 0
                                        ? `0 0 20px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.15)}`
                                        : '0 0 20px rgba(140, 0, 255, 0.3)',
                                }}
                            >
                                <h3 
                                    className="text-xl font-bold mb-4 text-white transition-all duration-700"
                                    style={{
                                        textShadow: displayedFavoriteColors.length > 0
                                            ? `
                                                0 0 10px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.8)},
                                                0 0 20px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.6)},
                                                0 0 30px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.4)}
                                            `
                                            : `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8)
                                            `,
                                    }}
                                >
                                    Favorite Song
                                </h3>
                                
                                <div className="flex gap-4 mb-4">
                                    {user.favoriteSong.image_url && (
                                        <img
                                            src={user.favoriteSong.image_url}
                                            alt={user.favoriteSong.title}
                                            className="w-24 h-24 rounded-lg object-cover border-2 transition-all duration-700"
                                            style={{
                                                borderColor: displayedFavoriteColors.length > 0
                                                    ? toRgba(pickGlowColor(displayedFavoriteColors), 0.7)
                                                    : '#8C00FF',
                                                boxShadow: displayedFavoriteColors.length > 0
                                                    ? `0 0 18px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.35)}`
                                                    : '0 0 20px rgba(140, 0, 255, 0.3)',
                                            }}
                                        />
                                    )}
                                    <div className="flex-1">
                                        <h4 
                                            className="text-lg font-bold text-white mb-1 transition-all duration-700"
                                            style={{
                                                textShadow: displayedFavoriteColors.length > 0
                                                    ? `
                                                        0 0 10px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.8)},
                                                        0 0 20px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.6)}
                                                    `
                                                    : `
                                                        0 0 10px rgba(140, 0, 255, 0.8),
                                                        0 0 20px rgba(140, 0, 255, 0.8)
                                                    `,
                                            }}
                                        >
                                            {user.favoriteSong.title}
                                        </h4>
                                        <p className="text-gray-300">{user.favoriteSong.artist}</p>
                                        {user.favoriteSong.album && (
                                            <p className="text-gray-400 text-sm">{user.favoriteSong.album}</p>
                                        )}
                                    </div>
                                </div>

                                {/* Favorite Song Note */}
                                {user.favoriteSongNote && (
                                    <div 
                                        className="mt-4 pt-4 border-t transition-all duration-700"
                                        style={{
                                            borderColor: displayedFavoriteColors.length > 0
                                                ? toRgba(pickGlowColor(displayedFavoriteColors), 0.2)
                                                : 'rgba(140, 0, 255, 0.3)',
                                        }}
                                    >
                                        <p 
                                            className="text-gray-300 italic transition-all duration-700"
                                            style={{
                                                textShadow: displayedFavoriteColors.length > 0
                                                    ? `
                                                        0 0 10px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.8)},
                                                        0 0 20px ${toRgba(pickGlowColor(displayedFavoriteColors), 0.6)}
                                                    `
                                                    : `
                                                        0 0 10px rgba(140, 0, 255, 0.8),
                                                        0 0 20px rgba(140, 0, 255, 0.8)
                                                    `,
                                            }}
                                        >
                                            "{user.favoriteSongNote}"
                                        </p>
                                    </div>
                                )}

                                {/* Spotify Player */}
                                {(user.favoriteSong.external_url || user.favoriteSong.api_id) && (
                                    <div className="mt-4">
                                        <Spotify
                                            link={user.favoriteSong.external_url || `https://open.spotify.com/track/${user.favoriteSong.api_id}`}
                                            width="100%"
                                            height="152"
                                        />
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Liked Songs Section with 3D Carousel */}
                        {user.likedSongs && user.likedSongs.length > 0 && (
                            <div
                                className="border-2 rounded-lg p-6 transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)]"
                                style={{
                                    borderColor: displayedLikedColors.length 
                                        ? toRgba(pickGlowColor(displayedLikedColors), 0.7)
                                        : 'rgba(140, 0, 255, 0.3)',
                                    background: displayedLikedColors.length
                                        ? `
                                            radial-gradient(circle at 20% 20%, ${toRgba(boostColor(displayedLikedColors[0] || 'rgb(140,0,255)', 1.1), 0.35)}, transparent 55%),
                                            radial-gradient(circle at 80% 25%, ${toRgba(boostColor(displayedLikedColors[1] || 'rgb(100,100,100)', 1.1), 0.30)}, transparent 55%),
                                            linear-gradient(135deg,
                                                ${toRgba(boostColor(displayedLikedColors[0] || 'rgb(140,0,255)', 1.1), 0.22)},
                                                ${toRgba(boostColor(displayedLikedColors[1] || 'rgb(120,80,120)', 1.1), 0.24)},
                                                ${toRgba(boostColor(displayedLikedColors[2] || 'rgb(80,80,80)', 1.1), 0.26)},
                                                rgba(0,0,0,0.7)
                                            )
                                          `
                                        : 'linear-gradient(135deg, rgba(12,12,12,0.9), rgba(28,28,28,0.85))',
                                    boxShadow: displayedLikedColors.length > 0
                                        ? `0 0 20px ${toRgba(pickGlowColor(displayedLikedColors), 0.15)}`
                                        : '0 0 20px rgba(140, 0, 255, 0.3)',
                                }}
                            >
                                <h3 
                                    className="text-xl font-bold mb-4 text-white transition-all duration-700"
                                    style={{
                                        textShadow: displayedLikedColors.length > 0
                                            ? `
                                                0 0 10px ${toRgba(pickGlowColor(displayedLikedColors), 0.8)},
                                                0 0 20px ${toRgba(pickGlowColor(displayedLikedColors), 0.6)},
                                                0 0 30px ${toRgba(pickGlowColor(displayedLikedColors), 0.4)}
                                            `
                                            : `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8)
                                            `,
                                    }}
                                >
                                    Liked Songs ({user.likedSongs.length})
                                </h3>
                                
                                {/* 3D Cover Flow Carousel */}
                                <div className="min-h-[300px] mb-4">
                                    <CoverFlowCarousel
                                        key={`carousel-${user.likedSongs.length}-${user.likedSongs.map(s => s.id).join('-')}`}
                                        songs={user.likedSongs}
                                        onSongClick={(song) => {
                                            console.log('Selected song:', song);
                                        }}
                                        onIndexChange={(index, song) => {
                                            setCurrentCarouselSong(song);
                                        }}
                                    />
                                </div>
                                
                                {/* Song Info - Displayed below carousel */}
                                {currentCarouselSong && (
                                    <CoverFlowSongInfo song={currentCarouselSong} />
                                )}
                                {!currentCarouselSong && user.likedSongs.length > 0 && (
                                    <CoverFlowSongInfo song={user.likedSongs[0]} />
                                )}
                            </div>
                        )}
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
}

