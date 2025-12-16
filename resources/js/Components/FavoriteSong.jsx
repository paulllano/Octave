import { useEffect, useState, useRef } from 'react';
import { usePage } from '@inertiajs/react';
import PrimaryButton from '@/Components/PrimaryButton';
import axios from 'axios';
import { Spotify } from 'react-spotify-embed';
import useAlbumArtColors from '@/Hooks/useAlbumArtColors';

// Preview settings - start at 5 seconds, play for 15 seconds
const PREVIEW_START = 5; // Start playback at 5 seconds
const PREVIEW_DURATION = 15; // Play for 15 seconds

export default function FavoriteSong({ favoriteSong: propFavoriteSong, favoriteSongNote: propFavoriteSongNote, onSetFavorite, onAudioReady, onRemoveFavorite }) {
    const { auth } = usePage().props;
    const [favoriteSong, setFavoriteSong] = useState(propFavoriteSong || null);
    const [favoriteSongNote, setFavoriteSongNote] = useState(propFavoriteSongNote || '');
    const [isEditingNote, setIsEditingNote] = useState(false);
    const [loading, setLoading] = useState(false);
    const [savingNote, setSavingNote] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [progress, setProgress] = useState(0);
    const [isEmbedPlaying, setIsEmbedPlaying] = useState(false); // Heuristic for Spotify embed
    const [previewFailed, setPreviewFailed] = useState(false); // Track if preview URL failed
    const audioRef = useRef(null);
    const previousSongIdRef = useRef(null);
    const previewCheckTimeoutRef = useRef(null);

    // Setup audio trimming and progress tracking with error detection
    useEffect(() => {
        if (!audioRef.current || !favoriteSong?.preview_url) {
            setPreviewFailed(false);
            return;
        }

        const audio = audioRef.current;
        setPreviewFailed(false); // Reset failure state when song changes

        // Time update handler - track progress and enforce duration limit
        const handleTimeUpdate = () => {
            const current = audio.currentTime;
            const maxTime = PREVIEW_START + PREVIEW_DURATION;
            
            // If we've reached the end of our trimmed preview, pause and reset
            if (current >= maxTime) {
                audio.pause();
                audio.currentTime = PREVIEW_START;
                setIsPlaying(false);
                setCurrentTime(0);
                setProgress(0);
                return;
            }

            // Calculate progress (0-100%) based on trimmed duration
            const relativeTime = current - PREVIEW_START;
            const progressPercent = Math.max(0, Math.min(100, (relativeTime / PREVIEW_DURATION) * 100));
            
            setCurrentTime(relativeTime);
            setProgress(progressPercent);
        };

        // Error handler - detect if preview URL fails
        const handleError = (e) => {
            console.error('Preview URL playback failed:', e);
            setPreviewFailed(true);
            setIsPlaying(false);
        };

        // Check if audio can actually load/play
        const handleLoadStart = () => {
            // Clear any existing timeout
            if (previewCheckTimeoutRef.current) {
                clearTimeout(previewCheckTimeoutRef.current);
            }
            
            // Set timeout to detect if audio fails to load
            previewCheckTimeoutRef.current = setTimeout(() => {
                if (audio.readyState === 0 || audio.networkState === 3) {
                    // Network error or no data
                    console.warn('Preview URL failed to load after timeout');
                    setPreviewFailed(true);
                }
            }, 5000); // 5 second timeout
        };

        const handleCanPlay = () => {
            // Clear timeout if audio loads successfully
            if (previewCheckTimeoutRef.current) {
                clearTimeout(previewCheckTimeoutRef.current);
            }
        };

        // Play/pause state tracking
        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => {
            setIsPlaying(false);
            audio.currentTime = PREVIEW_START;
            setCurrentTime(0);
            setProgress(0);
        };

        // Ensure we start at PREVIEW_START when playing
        const handleLoadedMetadata = () => {
            if (audio.currentTime < PREVIEW_START) {
                audio.currentTime = PREVIEW_START;
            }
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('loadedmetadata', handleLoadedMetadata);
        audio.addEventListener('error', handleError);
        audio.addEventListener('loadstart', handleLoadStart);
        audio.addEventListener('canplay', handleCanPlay);

        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata);
            audio.removeEventListener('error', handleError);
            audio.removeEventListener('loadstart', handleLoadStart);
            audio.removeEventListener('canplay', handleCanPlay);
            
            if (previewCheckTimeoutRef.current) {
                clearTimeout(previewCheckTimeoutRef.current);
            }
        };
    }, [favoriteSong?.preview_url]);

    useEffect(() => {
        if (propFavoriteSong) {
            const isNewSong = previousSongIdRef.current !== propFavoriteSong.id;
            setFavoriteSong(propFavoriteSong);
            
            // Auto-play preview if it's a new song and has a preview URL
            if (isNewSong && propFavoriteSong.preview_url && audioRef.current) {
                // Small delay to ensure audio element is ready
                setTimeout(() => {
                    if (audioRef.current) {
                        audioRef.current.currentTime = PREVIEW_START;
                        audioRef.current.play().catch((error) => {
                            // Browser may block autoplay - this is expected behavior
                            console.log('Autoplay prevented by browser:', error);
                        });
                    }
                }, 100);
            }
            
            previousSongIdRef.current = propFavoriteSong.id;
        }
    }, [propFavoriteSong]);

    useEffect(() => {
        if (propFavoriteSongNote !== undefined) {
            setFavoriteSongNote(propFavoriteSongNote || '');
        }
    }, [propFavoriteSongNote]);

    const handleSaveNote = async () => {
        if (!favoriteSong) return;
        
        setSavingNote(true);
        try {
            await axios.patch(route('songs.favorite.note'), {
                favorite_song_note: favoriteSongNote,
            });
            setIsEditingNote(false);
        } catch (error) {
            console.error('Error saving note:', error);
        } finally {
            setSavingNote(false);
        }
    };

    // Toggle play/pause
    const handlePlayPause = () => {
        if (!audioRef.current) return;

        if (isPlaying) {
            audioRef.current.pause();
        } else {
            // Ensure we're at the start position
            if (audioRef.current.currentTime < PREVIEW_START || 
                audioRef.current.currentTime >= PREVIEW_START + PREVIEW_DURATION) {
                audioRef.current.currentTime = PREVIEW_START;
            }
            audioRef.current.play();
        }
    };

    if (loading) {
        return (
            <div className="text-center py-8 text-gray-400">
                <p>Loading...</p>
            </div>
        );
    }

    if (!favoriteSong) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-400 mb-4">No favorite song set yet</p>
                {onSetFavorite && (
                    <PrimaryButton onClick={onSetFavorite}>
                        Set Favorite Song
                    </PrimaryButton>
                )}
            </div>
        );
    }

    const handleRemove = async () => {
        if (onRemoveFavorite) {
            await onRemoveFavorite();
        }
    };

    // Cleanup embed play timeout
    useEffect(() => {
        return () => {
            if (embedPlayTimeoutRef.current) {
                clearTimeout(embedPlayTimeoutRef.current);
            }
        };
    }, []);

    // Phase 1: Extract album art colors
    // Extract colors whenever we have an image URL (regardless of provider)
    const shouldExtractColors = !!favoriteSong?.image_url;
    const { colors: albumColors } = useAlbumArtColors(
        shouldExtractColors ? favoriteSong.image_url : null,
        3 // Extract 3 dominant colors
    );
    const embedPlayTimeoutRef = useRef(null);

    // Helper to turn "rgb(r, g, b)" into "rgba(r, g, b, a)"
    const toRgba = (rgbString, alpha, fallback = 'rgba(140, 0, 255, 0.6)') => {
        if (!rgbString) return fallback;
        const match = rgbString.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) return fallback;
        const [, r, g, b] = match;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    // Helper to boost color brightness and saturation for better gradients
    const boostColor = (rgbString, boost = 1.15) => {
        const match = rgbString?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) return rgbString || 'rgb(60, 60, 60)';
        let [r, g, b] = match.slice(1).map(Number);
        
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

    // Pick a glow color that avoids super-bright white-ish tones
    const pickGlowColor = () => {
        const palette = albumColors || [];
        // Prefer a darker color if the first is too bright
        const isTooBright = (rgbStr) => {
            const m = rgbStr?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
            if (!m) return false;
            const vals = m.slice(1).map(Number);
            const avg = (vals[0] + vals[1] + vals[2]) / 3;
            return avg > 200; // too light
        };
        let candidate = palette[0];
        if (isTooBright(candidate) && palette[1] && !isTooBright(palette[1])) candidate = palette[1];
        else if (isTooBright(candidate) && palette[2]) candidate = palette[2];
        if (!candidate) candidate = 'rgb(140, 0, 255)';
        return boostColor(candidate, 1.1); // slight boost but clamped
    };

    // Create gradient background using extracted colors only (no base purple)
    const getBackgroundStyle = () => {
        if (albumColors.length === 0) {
            return {
                background: 'linear-gradient(135deg, rgba(24,24,24,0.9), rgba(48,48,48,0.8))',
            };
        }

        // Create a vibrant gradient from album art colors
        const color1 = boostColor(albumColors[0] || 'rgb(120, 120, 120)');
        const color2 = boostColor(albumColors[1] || 'rgb(100, 100, 100)');
        const color3 = boostColor(albumColors[2] || 'rgb(80, 80, 80)');

        // More prominent when playing, subtle when not
        const opacity1 = isPlaying ? 0.6 : 0.3;
        const opacity2 = isPlaying ? 0.4 : 0.2;
        const opacity3 = isPlaying ? 0.3 : 0.15;

        return {
            background: `linear-gradient(135deg, ${toRgba(color1, opacity1)}, ${toRgba(color2, opacity2)}, ${toRgba(color3, opacity3)}, rgba(0, 0, 0, 0.7))`,
            backgroundSize: '200% 200%',
        };
    };

    // Heuristic: mark embed as playing when user clicks the embed container
    const handleEmbedPlayStart = () => {
        setIsEmbedPlaying(true);
        if (embedPlayTimeoutRef.current) clearTimeout(embedPlayTimeoutRef.current);
        // Assume playing for 45s unless clicked again
        embedPlayTimeoutRef.current = setTimeout(() => setIsEmbedPlaying(false), 45000);
    };

    // If we have no preview URL and we are showing the Spotify embed, assume playing for visual glow
    useEffect(() => {
        if (!favoriteSong?.preview_url && (favoriteSong?.external_url || favoriteSong?.api_id)) {
            setIsEmbedPlaying(true);
        }
    }, [favoriteSong?.preview_url, favoriteSong?.external_url, favoriteSong?.api_id]);

    return (
        <>
            {/* Global CSS animations */}
            <style>{`
                @keyframes gradientShift {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes pulse {
                    0%, 100% { opacity: 0.3; transform: scale(1); }
                    50% { opacity: 0.5; transform: scale(1.05); }
                }
                .album-gradient-animated {
                    animation: gradientShift 8s ease infinite;
                }
                .album-pulse-animated {
                    animation: pulse 3s ease-in-out infinite;
                }
                @keyframes hueDrift {
                    0% { filter: hue-rotate(0deg); }
                    50% { filter: hue-rotate(18deg); }
                    100% { filter: hue-rotate(0deg); }
                }
                .album-hue-animated {
                    animation: hueDrift 14s ease-in-out infinite;
                }
            `}</style>
            
            <div 
                className={`border-2 rounded-lg p-6 transition-all relative overflow-hidden ${albumColors.length > 0 ? 'album-gradient-animated album-hue-animated' : ''} ${ (isPlaying || isEmbedPlaying) ? 'scale-[1.01]' : '' }`}
                style={{
                    ...getBackgroundStyle(),
                    borderColor: albumColors.length > 0 ? toRgba(pickGlowColor(), 0.6, 'rgba(140,0,255,0.5)') : 'rgba(140,0,255,0.4)',
                    boxShadow: (isPlaying || isEmbedPlaying)
                        ? `0 0 24px ${toRgba(pickGlowColor(), 0.35, 'rgba(140,0,255,0.3)')}`
                        : `0 0 14px ${toRgba(pickGlowColor(), 0.22, 'rgba(140,0,255,0.2)')}`,
                }}
            >
                {/* Animated gradient overlay - show when colors available, more prominent when playing */}
                {albumColors.length > 0 && (
                    <div 
                        className={`absolute inset-0 pointer-events-none ${(isPlaying || isEmbedPlaying) ? 'opacity-50 album-pulse-animated' : 'opacity-20'}`}
                        style={{
                            background: `radial-gradient(circle at 30% 50%, ${toRgba(boostColor(albumColors[0]), 0.65)}, transparent 70%),
                                        radial-gradient(circle at 70% 50%, ${toRgba(boostColor(albumColors[1]), 0.45)}, transparent 70%)`,
                        }}
                    />
                )}
            
            {/* Content with relative positioning */}
            <div className="relative z-10">
            <div className="flex items-center justify-between mb-4">
                <h3 
                    className="text-lg font-bold text-white"
                    style={{
                        textShadow: '0 0 8px rgba(255,255,255,0.8), 0 0 16px rgba(255,255,255,0.6), 0 0 28px rgba(140,0,255,0.4)',
                    }}
                >
                    Your Favorite Song
                </h3>
                {/* Remove Button */}
                <button
                    onClick={handleRemove}
                    className="p-2 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-400 hover:text-red-300 transition-all border border-red-500/30 hover:border-red-500/50"
                    title="Remove favorite song"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </button>
            </div>
            
                <div className="flex items-center gap-4">
                {favoriteSong.image_url && (
                    <img
                        src={favoriteSong.image_url}
                        alt={favoriteSong.title}
                            className={`w-24 h-24 rounded-lg object-cover border-2 transition-all duration-200 ${ (isPlaying || isEmbedPlaying) ? 'scale-[1.03]' : '' }`}
                            style={{
                                borderColor: pickGlowColor(),
                                boxShadow: (isPlaying || isEmbedPlaying)
                                    ? `0 0 20px ${toRgba(pickGlowColor(), 0.45, 'rgba(140,0,255,0.35)')}`
                                    : undefined,
                            }}
                    />
                )}
                <div className="flex-1">
                    <h4 className="text-xl font-bold text-white mb-1">{favoriteSong.title}</h4>
                    <p className="text-gray-300">{favoriteSong.artist}</p>
                    {favoriteSong.album && (
                        <p className="text-gray-400 text-sm">{favoriteSong.album}</p>
                    )}
                </div>
            </div>

            {/* Favorite Song Note Section */}
            <div className="mt-4 pt-4 border-t border-[#8C00FF]/20">
                <div className="flex items-start justify-between gap-2 mb-2">
                    <label className="text-sm font-semibold text-gray-300">
                        Why is this your favorite song?
                    </label>
                    {!isEditingNote && favoriteSongNote && (
                        <button
                            onClick={() => setIsEditingNote(true)}
                            className="text-xs text-[#8C00FF] hover:text-[#A033FF] transition-colors"
                        >
                            Edit
                        </button>
                    )}
                </div>
                
                {isEditingNote ? (
                    <div className="space-y-2">
                        <textarea
                            value={favoriteSongNote}
                            onChange={(e) => setFavoriteSongNote(e.target.value)}
                            placeholder="Share why this song is special to you..."
                            className="w-full rounded-md border border-[#8C00FF]/30 bg-black/50 text-white placeholder-gray-500 shadow-sm focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50 min-h-[80px] resize-y p-3"
                            rows={3}
                        />
                        <div className="flex gap-2">
                            <PrimaryButton
                                onClick={handleSaveNote}
                                disabled={savingNote}
                                className="text-sm px-4 py-2"
                            >
                                {savingNote ? 'Saving...' : 'Save Note'}
                            </PrimaryButton>
                            <button
                                onClick={() => {
                                    setIsEditingNote(false);
                                    setFavoriteSongNote(propFavoriteSongNote || '');
                                }}
                                className="px-4 py-2 text-sm bg-transparent border border-gray-600 text-gray-300 rounded hover:border-gray-500 transition-colors"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                ) : favoriteSongNote ? (
                    <p className="text-sm text-gray-400 italic">"{favoriteSongNote}"</p>
                ) : (
                    <button
                        onClick={() => setIsEditingNote(true)}
                        className="text-sm text-white hover:text-[#E6D9FF] transition-colors italic"
                        style={{
                            textShadow: '0 0 6px rgba(255,255,255,0.8), 0 0 14px rgba(140,0,255,0.5)',
                        }}
                    >
                        + Add a note about why this is your favorite
                    </button>
                )}
            </div>

            {/* Playback: Preview URL or Embed */}
            {favoriteSong.preview_url && !previewFailed ? (
                <div className="mt-4 relative group">
                    {/* Hidden audio element */}
                    <audio
                        ref={audioRef}
                        src={favoriteSong.preview_url}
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
            ) : (favoriteSong.preview_url && previewFailed) || (favoriteSong.external_url || favoriteSong.api_id) ? (
                <div className="mt-4">
                    {/* Fallback: Spotify Embed */}
                    {favoriteSong.external_url || favoriteSong.api_id ? (
                        <div 
                            className={`relative backdrop-blur-md rounded-lg border-2 p-4 hover:border-[#8C00FF]/60 transition-all shadow-lg ${albumColors.length > 0 ? 'album-gradient-animated album-hue-animated' : ''}`}
                            style={
                                albumColors.length > 0
                                    ? {
                                          background: `linear-gradient(135deg, ${toRgba(boostColor(albumColors[0]), 0.55)}, ${toRgba(boostColor(albumColors[1]), 0.4)}, ${toRgba(boostColor(albumColors[2]), 0.28)}, rgba(0, 0, 0, 0.7))`,
                                          backgroundSize: '200% 200%',
                                          borderColor: toRgba(pickGlowColor(), 0.7, 'rgba(140,0,255,0.4)'),
                                          boxShadow: (isPlaying || isEmbedPlaying)
                                              ? `0 0 22px ${toRgba(pickGlowColor(), 0.35, 'rgba(140,0,255,0.3)')}`
                                              : `0 0 12px ${toRgba(pickGlowColor(), 0.18, 'rgba(140,0,255,0.18)')}`,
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
                                    link={favoriteSong.external_url || `https://open.spotify.com/track/${favoriteSong.api_id}`}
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
                                href={favoriteSong.external_url || `https://open.spotify.com/track/${favoriteSong.api_id}`}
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
            </div>
            </div>
        </>
    );
}

