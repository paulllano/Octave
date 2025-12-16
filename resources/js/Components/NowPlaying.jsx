import { useEffect, useRef, useState } from 'react';
import { Spotify } from 'react-spotify-embed';

// Preview settings - start at 5 seconds, play for 15 seconds
const PREVIEW_START = 5; // Start playback at 5 seconds
const PREVIEW_DURATION = 15; // Play for 15 seconds

export default function NowPlaying({ 
    song, 
    onClose, 
    onSetFavorite, 
    onLike, 
    isFavorited, 
    isLiked 
}) {
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [progress, setProgress] = useState(0);
    const [previewFailed, setPreviewFailed] = useState(false);
    const audioRef = useRef(null);

    // Setup audio playback
    useEffect(() => {
        if (!song || !song.preview_url) {
            setPreviewFailed(true);
            return;
        }

        // Validate preview URL format
        if (!song.preview_url.startsWith('http')) {
            console.error('Invalid preview URL format:', song.preview_url);
            setPreviewFailed(true);
            return;
        }

        // Create audio element
        const audio = new Audio();
        audio.preload = 'auto';
        audioRef.current = audio;

        // Setup trimming and progress tracking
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

        const handlePlay = () => setIsPlaying(true);
        const handlePause = () => setIsPlaying(false);
        const handleEnded = () => {
            setIsPlaying(false);
            audio.currentTime = PREVIEW_START;
            setCurrentTime(0);
            setProgress(0);
        };

        const handleError = (e) => {
            console.error('Audio playback error:', e);
            setPreviewFailed(true);
            setIsPlaying(false);
        };

        audio.addEventListener('timeupdate', handleTimeUpdate);
        audio.addEventListener('play', handlePlay);
        audio.addEventListener('pause', handlePause);
        audio.addEventListener('ended', handleEnded);
        audio.addEventListener('error', handleError);

        // Set source and auto-play
        audio.src = song.preview_url;
        audio.currentTime = PREVIEW_START;
        audio.play().catch((error) => {
            console.error('Error playing audio:', error);
            setPreviewFailed(true);
        });

        // Cleanup
        return () => {
            audio.removeEventListener('timeupdate', handleTimeUpdate);
            audio.removeEventListener('play', handlePlay);
            audio.removeEventListener('pause', handlePause);
            audio.removeEventListener('ended', handleEnded);
            audio.removeEventListener('error', handleError);
            audio.pause();
            audio.src = '';
        };
    }, [song]);

    // Toggle play/pause
    const handleTogglePlay = () => {
        if (!audioRef.current) return;
        
        if (audioRef.current.paused) {
            audioRef.current.play().catch(err => console.error('Play error:', err));
        } else {
            audioRef.current.pause();
        }
    };

    // Format time display
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    if (!song) return null;

    const hasPreview = song.preview_url && !previewFailed;

    return (
        <div className="bg-gradient-to-br from-black/80 to-black/90 backdrop-blur-md border-2 border-[#8C00FF]/50 rounded-lg p-6 shadow-[0_0_30px_rgba(140,0,255,0.5)] mb-4">
            <div className="flex items-center gap-6">
                {/* Album Artwork */}
                {song.image_url && (
                    <img
                        src={song.image_url}
                        alt={song.title}
                        className={`w-20 h-20 rounded-lg object-cover border-2 transition-all ${
                            isPlaying
                                ? 'border-[#8C00FF] scale-105'
                                : 'border-[#8C00FF]/50'
                        }`}
                        style={{
                            boxShadow: isPlaying
                                ? '0 0 25px rgba(140, 0, 255, 0.8)'
                                : '0 0 10px rgba(140, 0, 255, 0.3)',
                        }}
                    />
                )}

                {/* Song Info */}
                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-white font-bold text-lg truncate">{song.title}</h3>
                        {isPlaying && hasPreview && (
                            <div className="flex gap-1">
                                <div className="w-1 h-4 bg-[#8C00FF] rounded animate-pulse" style={{ animationDelay: '0s' }}></div>
                                <div className="w-1 h-5 bg-[#8C00FF] rounded animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                                <div className="w-1 h-4 bg-[#8C00FF] rounded animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                            </div>
                        )}
                    </div>
                    <p className="text-gray-300 text-sm truncate">{song.artist}</p>
                    {song.album && (
                        <p className="text-gray-500 text-xs truncate">{song.album}</p>
                    )}

                    {/* Progress Bar */}
                    {hasPreview && (
                        <div className="mt-3">
                            <div className="h-2 bg-black/50 rounded-full overflow-hidden border border-[#8C00FF]/20">
                                <div 
                                    className="h-full bg-gradient-to-r from-[#8C00FF] to-[#A033FF] transition-all duration-100 shadow-sm shadow-[#8C00FF]/50"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>
                            <div className="flex justify-between text-xs text-gray-400 mt-1">
                                <span>{formatTime(currentTime)}</span>
                                <span>{formatTime(PREVIEW_DURATION)}</span>
                            </div>
                        </div>
                    )}
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3">
                    {/* Play/Pause Button */}
                    {hasPreview && (
                        <button
                            onClick={handleTogglePlay}
                            className="w-12 h-12 rounded-full bg-[#8C00FF] text-white flex items-center justify-center hover:bg-[#A033FF] transition-all shadow-[0_0_20px_rgba(140,0,255,0.6)] hover:shadow-[0_0_30px_rgba(140,0,255,0.8)]"
                        >
                            {isPlaying ? (
                                <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                                </svg>
                            ) : (
                                <svg className="w-6 h-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                    <path d="M8 5v14l11-7z"/>
                                </svg>
                            )}
                        </button>
                    )}

                    {/* Favorite Button */}
                    <button
                        onClick={() => onSetFavorite && onSetFavorite(song)}
                        className={`p-3 rounded-lg transition-all ${
                            isFavorited
                                ? 'bg-[#8C00FF] text-white shadow-[0_0_15px_rgba(140,0,255,0.6)]'
                                : 'bg-black/50 text-gray-400 hover:bg-[#8C00FF]/20 hover:text-[#8C00FF]'
                        }`}
                        title={isFavorited ? 'Remove from favorites' : 'Set as favorite'}
                    >
                        <svg 
                            className="w-5 h-5" 
                            fill={isFavorited ? "currentColor" : "none"} 
                            stroke="currentColor" 
                            viewBox="0 0 24 24"
                        >
                            <path 
                                strokeLinecap="round" 
                                strokeLinejoin="round" 
                                strokeWidth={2} 
                                d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" 
                            />
                        </svg>
                    </button>

                    {/* Like Button */}
                    <button
                        onClick={() => onLike && onLike(song)}
                        className={`p-3 rounded-lg transition-all ${
                            isLiked
                                ? 'bg-[#8C00FF] text-white shadow-[0_0_15px_rgba(140,0,255,0.6)]'
                                : 'bg-black/50 text-gray-400 hover:bg-[#8C00FF]/20 hover:text-[#8C00FF]'
                        }`}
                        title={isLiked ? 'Unlike' : 'Like'}
                    >
                        <svg 
                            className="w-5 h-5" 
                            fill={isLiked ? "currentColor" : "none"} 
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

                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="p-3 rounded-lg bg-black/50 text-gray-400 hover:bg-red-500/20 hover:text-red-400 transition-all"
                        title="Close player"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
            </div>

            {/* Spotify Embed Fallback */}
            {previewFailed && (song.external_url || song.api_id) && (
                <div className="mt-4 pt-4 border-t border-[#8C00FF]/20">
                    <p className="text-xs text-gray-400 mb-2 text-center">
                        Preview unavailable - Using Spotify player
                    </p>
                    <div className="rounded-lg overflow-hidden">
                        <Spotify
                            link={song.external_url || `https://open.spotify.com/track/${song.api_id}`}
                            width="100%"
                            height="152"
                        />
                    </div>
                </div>
            )}
        </div>
    );
}

