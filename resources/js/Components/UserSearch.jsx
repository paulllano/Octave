import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Spotify } from 'react-spotify-embed';

// Preview settings - start at 5 seconds, play for 15 seconds
const PREVIEW_START = 5; // Start playback at 5 seconds
const PREVIEW_DURATION = 15; // Play for 15 seconds

export default function UserSearch({ onUserSelect }) {
    const [query, setQuery] = useState('');
    const [users, setUsers] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [playingUserId, setPlayingUserId] = useState(null);
    const [progress, setProgress] = useState({});
    const [previewFailed, setPreviewFailed] = useState({});
    const audioRefs = useRef({});

    // Handle user card click - play their favorite song
    const handleUserClick = (user) => {
        const song = user.favoriteSong;
        
        if (!song) {
            console.warn('User has no favorite song');
            return;
        }

        // If clicking the same user, toggle play/pause
        if (playingUserId === user.id) {
            const audio = audioRefs.current[user.id];
            if (audio) {
                if (audio.paused) {
                    audio.play().catch(err => console.error('Play error:', err));
                } else {
                    audio.pause();
                }
            }
            return;
        }

        // Stop any currently playing audio
        Object.values(audioRefs.current).forEach((audio) => {
            if (audio && !audio.paused) {
                audio.pause();
                audio.currentTime = PREVIEW_START;
            }
        });

        // Check if preview URL exists and is valid
        if (!song.preview_url) {
            // No preview available - will show Spotify embed
            setPlayingUserId(user.id);
            if (onUserSelect) {
                onUserSelect(user, null);
            }
            return;
        }

        // Validate preview URL format
        if (!song.preview_url.startsWith('http')) {
            console.error('Invalid preview URL format:', song.preview_url);
            return;
        }

        // Get or create audio element
        let audio = audioRefs.current[user.id];
        
        if (!audio) {
            audio = new Audio();
            audio.preload = 'auto';
            audioRefs.current[user.id] = audio;
            
            // Setup trimming and progress tracking
            const handleTimeUpdate = () => {
                const current = audio.currentTime;
                const maxTime = PREVIEW_START + PREVIEW_DURATION;
                
                // If we've reached the end of our trimmed preview, pause and reset
                if (current >= maxTime) {
                    audio.pause();
                    audio.currentTime = PREVIEW_START;
                    setPlayingUserId(null);
                    setProgress(prev => ({ ...prev, [user.id]: 0 }));
                    return;
                }

                // Calculate progress (0-100%) based on trimmed duration
                const relativeTime = current - PREVIEW_START;
                const progressPercent = Math.max(0, Math.min(100, (relativeTime / PREVIEW_DURATION) * 100));
                setProgress(prev => ({ ...prev, [user.id]: progressPercent }));
            };

            audio.addEventListener('timeupdate', handleTimeUpdate);
            
            audio.addEventListener('ended', () => {
                setPlayingUserId(null);
                setProgress(prev => ({ ...prev, [user.id]: 0 }));
            });
            
            audio.addEventListener('error', (e) => {
                console.error('Audio playback error:', e);
                setPreviewFailed(prev => ({ ...prev, [user.id]: true }));
                setPlayingUserId(null);
                setProgress(prev => ({ ...prev, [user.id]: 0 }));
            });

            audio.addEventListener('loadedmetadata', () => {
                // Ensure we start at PREVIEW_START
                if (audio.currentTime < PREVIEW_START) {
                    audio.currentTime = PREVIEW_START;
                }
            });

            audio.addEventListener('play', () => {
                setPlayingUserId(user.id);
            });

            audio.addEventListener('pause', () => {
                // Only clear playing state if we're not at the start
                if (audio.currentTime > PREVIEW_START + 1) {
                    // Keep playing state for resume
                } else {
                    setPlayingUserId(null);
                }
            });
        }

        // Set the source and play
        if (audio.src !== song.preview_url) {
            audio.src = song.preview_url;
        }
        
        // Reset to start position and play
        audio.currentTime = PREVIEW_START;
        audio.play().then(() => {
            setPlayingUserId(user.id);
            if (onUserSelect) {
                onUserSelect(user, audio);
            }
        }).catch((error) => {
            // If play fails, try loading first
            console.error('Error playing audio:', error);
            audio.load();
            audio.addEventListener('canplaythrough', () => {
                audio.currentTime = PREVIEW_START;
                audio.play().then(() => {
                    setPlayingUserId(user.id);
                    if (onUserSelect) {
                        onUserSelect(user, audio);
                    }
                }).catch((err) => {
                    console.error('Error playing audio after load:', err);
                    setPreviewFailed(prev => ({ ...prev, [user.id]: true }));
                });
            }, { once: true });
        });
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        
        if (!query.trim()) return;

        setIsSearching(true);
        
        try {
            const response = await axios.get(route('users.search'), {
                params: { query, limit: 20 }
            });
            
            console.log('User search response:', response.data);
            setUsers(response.data.users || []);
            
            // Reset playing state when new search
            Object.values(audioRefs.current).forEach((audio) => {
                if (audio && !audio.paused) {
                    audio.pause();
                    audio.currentTime = PREVIEW_START;
                }
            });
            setPlayingUserId(null);
            setProgress({});
            
            if (!response.data.users || response.data.users.length === 0) {
                console.warn('No users returned from search');
            }
            
        } catch (error) {
            console.error('User search error:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
            });
            setUsers([]);
        } finally {
            setIsSearching(false);
        }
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
        };
    }, []);

    return (
        <div className="w-full">
            <form onSubmit={handleSearch} className="mb-6">
                <div className="flex gap-3">
                    <TextInput
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for users..."
                        className="flex-1 bg-black border-[#8C00FF]/30 text-white placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                    />
                    <PrimaryButton type="submit" disabled={isSearching || !query.trim()}>
                        {isSearching ? 'Searching...' : 'Search'}
                    </PrimaryButton>
                </div>
            </form>

            {/* Search Results */}
            {users.length > 0 && (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                    {users.map((user) => {
                        const song = user.favoriteSong;
                        const isPlaying = playingUserId === user.id;
                        const hasPreview = song?.preview_url && !previewFailed[user.id];

                        if (!song) return null;

                        return (
                            <div
                                key={user.id}
                                className={`p-4 bg-black/50 border rounded-lg transition-all cursor-pointer ${
                                    isPlaying
                                        ? 'border-[#8C00FF] bg-[#8C00FF]/10 shadow-[0_0_20px_rgba(140,0,255,0.5)]'
                                        : 'border-[#8C00FF]/30 hover:border-[#8C00FF] hover:bg-[#8C00FF]/5'
                                }`}
                                onClick={() => handleUserClick(user)}
                            >
                                {/* User Info */}
                                <div className="flex items-center gap-4 mb-3">
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
                                        style={{
                                            background: 'linear-gradient(135deg, #8C00FF, #A033FF)',
                                            color: 'white',
                                            textShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
                                        }}
                                    >
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <h3 className="text-white font-bold text-lg truncate">{user.name}</h3>
                                        <p className="text-gray-400 text-sm">'s favorite song</p>
                                    </div>
                                    {isPlaying && hasPreview && (
                                        <div className="flex gap-1">
                                            <div className="w-1 h-4 bg-[#8C00FF] rounded animate-pulse" style={{ animationDelay: '0s' }}></div>
                                            <div className="w-1 h-6 bg-[#8C00FF] rounded animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                                            <div className="w-1 h-4 bg-[#8C00FF] rounded animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                        </div>
                                    )}
                                </div>

                                {/* Favorite Song Note */}
                                {user.favoriteSongNote && (
                                    <div className="mb-3">
                                        <p className="text-xs text-gray-400 italic">
                                            "{user.favoriteSongNote}"
                                        </p>
                                    </div>
                                )}

                                {/* Audio Preview with Overlay or Spotify Link */}
                                {hasPreview ? (
                                    <div className="mt-2 pt-2 border-t border-[#8C00FF]/20">
                                        {/* Glassmorphism Overlay with Custom Player */}
                                        <div className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border border-[#8C00FF]/40 p-2 hover:border-[#8C00FF]/60 transition-all">
                                            {/* Play/Pause Indicator and Progress */}
                                            <div className="flex items-center gap-2">
                                                {/* Play/Pause Icon */}
                                                <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#8C00FF]/30 border border-[#8C00FF]/50 flex items-center justify-center">
                                                    {isPlaying ? (
                                                        <svg className="w-3 h-3 text-[#8C00FF]" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                                                        </svg>
                                                    ) : (
                                                        <svg className="w-3 h-3 text-[#8C00FF] ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                                            <path d="M8 5v14l11-7z"/>
                                                        </svg>
                                                    )}
                                                </div>
                                                
                                                {/* Progress Bar */}
                                                <div className="flex-1">
                                                    <div className="h-1 bg-black/50 rounded-full overflow-hidden border border-[#8C00FF]/20">
                                                        <div 
                                                            className="h-full bg-gradient-to-r from-[#8C00FF] to-[#A033FF] transition-all duration-100 shadow-sm shadow-[#8C00FF]/50"
                                                            style={{ width: `${progress[user.id] || 0}%` }}
                                                        />
                                                    </div>
                                                    <p className="text-xs text-gray-400 mt-0.5 text-center">
                                                        {isPlaying ? 'Playing...' : 'Click to play'}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ) : (song.external_url || song.api_id) ? (
                                    <div className="mt-2 pt-2 border-t border-[#8C00FF]/20">
                                        {/* Fallback: Spotify Embed */}
                                        <div className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border border-[#8C00FF]/40 p-2 hover:border-[#8C00FF]/60 transition-all">
                                            <p className="text-xs text-gray-400 mb-1 text-center">
                                                {previewFailed[user.id] ? 'Preview unavailable - Using Spotify player' : 'Preview not available'}
                                            </p>
                                            <div className="rounded-lg overflow-hidden">
                                                <Spotify
                                                    link={song.external_url || `https://open.spotify.com/track/${song.api_id}`}
                                                    width="100%"
                                                    height="100"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="mt-2 pt-2 border-t border-[#8C00FF]/20">
                                        <p className="text-xs text-gray-500 text-center">
                                            No preview available
                                        </p>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {/* No results message */}
            {!isSearching && users.length === 0 && query && (
                <div className="text-center py-8 text-gray-400">
                    <p>No users found</p>
                    <p className="text-sm mt-2">Try a different search term</p>
                </div>
            )}
        </div>
    );
}

