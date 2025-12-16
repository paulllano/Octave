import { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Spotify } from 'react-spotify-embed';

// Preview settings - start at 5 seconds, play for 15 seconds
const PREVIEW_START = 5; // Start playback at 5 seconds
const PREVIEW_DURATION = 15; // Play for 15 seconds

export default function UnifiedSearch({ onSetFavorite, onLike, onUserSelect, onSongSelect, currentFavoriteSong, likedSongs = [] }) {
    const [query, setQuery] = useState('');
    const [songs, setSongs] = useState([]);
    const [users, setUsers] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [activeTab, setActiveTab] = useState('all'); // 'all', 'songs', 'users'
    
    // Audio playback state for users (songs now handled by NowPlaying component)
    const [playingUserId, setPlayingUserId] = useState(null);
    const [progress, setProgress] = useState({});
    const [previewFailed, setPreviewFailed] = useState({});
    const audioRefs = useRef({});

    // Check if song is favorited
    const isFavorited = (song) => {
        return currentFavoriteSong && currentFavoriteSong.id === song.id;
    };

    // Check if song is liked
    const isLiked = (song) => {
        return likedSongs.some(s => s.id === song.id);
    };

    // Handle favorite button click
    const handleFavoriteClick = (e, song) => {
        e.stopPropagation(); // Prevent card click
        if (onSetFavorite) {
            onSetFavorite(song);
        }
    };

    // Handle like button click
    const handleLikeClick = (e, song) => {
        e.stopPropagation(); // Prevent card click
        if (onLike) {
            onLike(song);
        }
    };

    // Handle song card click - pass to parent for NowPlaying component
    const handleSongClick = (song) => {
        if (onSongSelect) {
            onSongSelect(song);
        }
    };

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
            // Search both songs and users in parallel
            const [songsResponse, usersResponse] = await Promise.all([
                axios.get(route('songs.search'), {
                    params: { query, limit: 10 }
                }).catch(err => {
                    console.error('Song search error:', err);
                    return { data: { songs: [] } };
                }),
                axios.get(route('users.search'), {
                    params: { query, limit: 10 }
                }).catch(err => {
                    console.error('User search error:', err);
                    return { data: { users: [] } };
                })
            ]);
            
            console.log('Unified search response:', {
                songs: songsResponse.data.songs || [],
                users: usersResponse.data.users || []
            });
            
            setSongs(songsResponse.data.songs || []);
            setUsers(usersResponse.data.users || []);
            
            // Reset playing state when new search
            Object.values(audioRefs.current).forEach((audio) => {
                if (audio && !audio.paused) {
                    audio.pause();
                    audio.currentTime = PREVIEW_START;
                }
            });
            setPlayingUserId(null);
            setProgress({});
            
        } catch (error) {
            console.error('Unified search error:', error);
            setSongs([]);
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

    const hasResults = songs.length > 0 || users.length > 0;
    const showSongs = activeTab === 'all' || activeTab === 'songs';
    const showUsers = activeTab === 'all' || activeTab === 'users';

    return (
        <div className="w-full">
            <form onSubmit={handleSearch} className="mb-6">
                <div className="flex gap-3">
                    <TextInput
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search for songs or users..."
                        className="flex-1 bg-black border-[#8C00FF]/30 text-white placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                    />
                    <PrimaryButton type="submit" disabled={isSearching || !query.trim()}>
                        {isSearching ? 'Searching...' : 'Search'}
                    </PrimaryButton>
                </div>
            </form>

            {/* Tab Selector - only show if we have results */}
            {hasResults && (
                <div className="flex gap-2 mb-4 border-b border-[#8C00FF]/20 pb-2">
                    <button
                        type="button"
                        onClick={() => setActiveTab('all')}
                        className={`px-4 py-2 text-sm font-medium transition-colors ${
                            activeTab === 'all'
                                ? 'text-[#8C00FF] border-b-2 border-[#8C00FF]'
                                : 'text-gray-400 hover:text-gray-300'
                        }`}
                    >
                        All ({songs.length + users.length})
                    </button>
                    {songs.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setActiveTab('songs')}
                            className={`px-4 py-2 text-sm font-medium transition-colors ${
                                activeTab === 'songs'
                                    ? 'text-[#8C00FF] border-b-2 border-[#8C00FF]'
                                    : 'text-gray-400 hover:text-gray-300'
                            }`}
                        >
                            Songs ({songs.length})
                        </button>
                    )}
                    {users.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setActiveTab('users')}
                            className={`px-4 py-2 text-sm font-medium transition-colors ${
                                activeTab === 'users'
                                    ? 'text-[#8C00FF] border-b-2 border-[#8C00FF]'
                                    : 'text-gray-400 hover:text-gray-300'
                            }`}
                        >
                            Users ({users.length})
                        </button>
                    )}
                </div>
            )}

            {/* Search Results */}
            {hasResults && (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                    {/* Songs Section */}
                    {showSongs && songs.length > 0 && (
                        <div>
                            {activeTab === 'all' && (
                                <h3 className="text-sm font-bold text-[#8C00FF] mb-3 uppercase tracking-wider">
                                    Songs
                                </h3>
                            )}
                            <div className="space-y-2">
                                {songs.map((song) => {
                                    const favorited = isFavorited(song);
                                    const liked = isLiked(song);
                                    
                                    return (
                                        <div
                                            key={song.id}
                                            className="p-4 bg-black/50 border border-[#8C00FF]/30 rounded-lg hover:border-[#8C00FF] hover:bg-[#8C00FF]/5 transition-all cursor-pointer"
                                            onClick={() => handleSongClick(song)}
                                        >
                                            <div className="flex items-center gap-4">
                                                {song.image_url && (
                                                    <img
                                                        src={song.image_url}
                                                        alt={song.title}
                                                        className="w-16 h-16 rounded object-cover"
                                                    />
                                                )}
                                                <div className="flex-1">
                                                    <h3 className="text-white font-bold">{song.title}</h3>
                                                    <p className="text-gray-400 text-sm">{song.artist}</p>
                                                    {song.album && (
                                                        <p className="text-gray-500 text-xs">{song.album}</p>
                                                    )}
                                                </div>
                                                
                                                {/* Action Buttons */}
                                                <div className="flex items-center gap-2">
                                                    {/* Favorite Button */}
                                                    <button
                                                        onClick={(e) => handleFavoriteClick(e, song)}
                                                        className={`p-2 rounded-lg transition-all ${
                                                            favorited
                                                                ? 'bg-[#8C00FF] text-white shadow-[0_0_15px_rgba(140,0,255,0.6)]'
                                                                : 'bg-black/50 text-gray-400 hover:bg-[#8C00FF]/20 hover:text-[#8C00FF]'
                                                        }`}
                                                        title={favorited ? 'Remove from favorites' : 'Set as favorite'}
                                                    >
                                                        <svg 
                                                            className="w-5 h-5" 
                                                            fill={favorited ? "currentColor" : "none"} 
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
                                                        onClick={(e) => handleLikeClick(e, song)}
                                                        className={`p-2 rounded-lg transition-all ${
                                                            liked
                                                                ? 'bg-[#8C00FF] text-white shadow-[0_0_15px_rgba(140,0,255,0.6)]'
                                                                : 'bg-black/50 text-gray-400 hover:bg-[#8C00FF]/20 hover:text-[#8C00FF]'
                                                        }`}
                                                        title={liked ? 'Unlike' : 'Like'}
                                                    >
                                                        <svg 
                                                            className="w-5 h-5" 
                                                            fill={liked ? "currentColor" : "none"} 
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
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Users Section */}
                    {showUsers && users.length > 0 && (
                        <div>
                            {activeTab === 'all' && (
                                <h3 className="text-sm font-bold text-[#8C00FF] mb-3 uppercase tracking-wider">
                                    Users
                                </h3>
                            )}
                            <div className="space-y-3">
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

                                            {/* Song Info */}
                                            <div className="flex items-center gap-4 mb-3">
                                                {song.image_url && (
                                                    <img
                                                        src={song.image_url}
                                                        alt={song.title}
                                                        className={`w-16 h-16 rounded-lg object-cover border-2 transition-all ${
                                                            isPlaying
                                                                ? 'border-[#8C00FF] scale-110'
                                                                : 'border-[#8C00FF]/30'
                                                        }`}
                                                        style={{
                                                            boxShadow: isPlaying
                                                                ? '0 0 20px rgba(140, 0, 255, 0.6)'
                                                                : 'none',
                                                        }}
                                                    />
                                                )}
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-white font-bold text-base mb-1 truncate">{song.title}</h4>
                                                    <p className="text-gray-300 text-sm truncate">{song.artist}</p>
                                                    {song.album && (
                                                        <p className="text-gray-500 text-xs truncate">{song.album}</p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Favorite Song Note */}
                                            {user.favoriteSongNote && (
                                                <div className="mb-3 pt-3 border-t border-[#8C00FF]/20">
                                                    <p className="text-xs text-gray-400 italic">
                                                        "{user.favoriteSongNote}"
                                                    </p>
                                                </div>
                                            )}

                                            {/* Audio Preview with Overlay or Spotify Link */}
                                            {hasPreview ? (
                                                <div className="mt-3 pt-3 border-t border-[#8C00FF]/20">
                                                    {/* Glassmorphism Overlay with Custom Player */}
                                                    <div className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border border-[#8C00FF]/40 p-3 hover:border-[#8C00FF]/60 transition-all">
                                                        {/* Play/Pause Indicator and Progress */}
                                                        <div className="flex items-center gap-3">
                                                            {/* Play/Pause Icon */}
                                                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-[#8C00FF]/30 border border-[#8C00FF]/50 flex items-center justify-center">
                                                                {isPlaying ? (
                                                                    <svg className="w-4 h-4 text-[#8C00FF]" fill="currentColor" viewBox="0 0 24 24">
                                                                        <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z"/>
                                                                    </svg>
                                                                ) : (
                                                                    <svg className="w-4 h-4 text-[#8C00FF] ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                                                        <path d="M8 5v14l11-7z"/>
                                                                    </svg>
                                                                )}
                                                            </div>
                                                            
                                                            {/* Progress Bar */}
                                                            <div className="flex-1">
                                                                <div className="h-1.5 bg-black/50 rounded-full overflow-hidden border border-[#8C00FF]/20">
                                                                    <div 
                                                                        className="h-full bg-gradient-to-r from-[#8C00FF] to-[#A033FF] transition-all duration-100 shadow-sm shadow-[#8C00FF]/50"
                                                                        style={{ width: `${progress[user.id] || 0}%` }}
                                                                    />
                                                                </div>
                                                                <p className="text-xs text-gray-400 mt-1 text-center">
                                                                    {isPlaying ? 'Playing...' : 'Click to play'}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (song.external_url || song.api_id) ? (
                                                <div className="mt-3 pt-3 border-t border-[#8C00FF]/20">
                                                    {/* Fallback: Spotify Embed */}
                                                    <div className="relative bg-gradient-to-br from-black/60 to-black/80 backdrop-blur-md rounded-lg border border-[#8C00FF]/40 p-3 hover:border-[#8C00FF]/60 transition-all">
                                                        <p className="text-xs text-gray-400 mb-2 text-center">
                                                            {previewFailed[user.id] ? 'Preview unavailable - Using Spotify player' : 'Preview not available'}
                                                        </p>
                                                        <div className="rounded-lg overflow-hidden">
                                                            <Spotify
                                                                link={song.external_url || `https://open.spotify.com/track/${song.api_id}`}
                                                                width="100%"
                                                                height="152"
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ) : (
                                                <div className="mt-3 pt-3 border-t border-[#8C00FF]/20">
                                                    <p className="text-xs text-gray-500 text-center">
                                                        No preview available
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* No results message */}
            {!isSearching && !hasResults && query && (
                <div className="text-center py-8 text-gray-400">
                    <p>No results found</p>
                    <p className="text-sm mt-2">Try a different search term</p>
                </div>
            )}
        </div>
    );
}

