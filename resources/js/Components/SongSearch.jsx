import { useState } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';

export default function SongSearch({ onSongSelect, onSetFavorite, onLike, currentFavoriteSong, likedSongs = [] }) {
    const [query, setQuery] = useState('');
    const [songs, setSongs] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [pendingSong, setPendingSong] = useState(null);

    // Check if song is favorited
    const isFavorited = (song) => {
        return currentFavoriteSong && currentFavoriteSong.id === song.id;
    };

    // Check if song is liked
    const isLiked = (song) => {
        return likedSongs.some(s => s.id === song.id);
    };

    // Handle favorite button click - show confirmation modal
    const handleFavoriteClick = (e, song) => {
        e.stopPropagation(); // Prevent card click
        if (isFavorited(song)) {
            // If already favorited, remove it directly
            if (onSetFavorite) {
                onSetFavorite(null); // Remove favorite
            }
        } else {
            // Show confirmation modal
            setPendingSong(song);
            setShowConfirmModal(true);
        }
    };

    // Confirm favorite action
    const handleConfirmFavorite = () => {
        if (pendingSong && onSetFavorite) {
            onSetFavorite(pendingSong);
        }
        setShowConfirmModal(false);
        setPendingSong(null);
    };

    // Cancel favorite action
    const handleCancelFavorite = () => {
        setShowConfirmModal(false);
        setPendingSong(null);
    };

    // Handle like button click
    const handleLikeClick = (e, song) => {
        e.stopPropagation(); // Prevent card click
        if (onLike) {
            onLike(song);
        }
    };

    const handleSearch = async (e) => {
        e.preventDefault();
        
        if (!query.trim()) return;

        setIsSearching(true);
        setHasSearched(true);
        
        try {
            const response = await axios.get(route('songs.search'), {
                params: { query, limit: 20 }
            });
            
            console.log('Search response:', response.data);
            setSongs(response.data.songs || []);
            
            if (!response.data.songs || response.data.songs.length === 0) {
                console.warn('No songs returned from search');
            }
            
        } catch (error) {
            console.error('Search error:', error);
            console.error('Error details:', {
                message: error.message,
                response: error.response?.data,
                status: error.response?.status,
            });
            setSongs([]);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div className="w-full">
            {/* Confirmation Modal */}
            {showConfirmModal && pendingSong && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in">
                    <div 
                        className="relative bg-black border-2 border-[#8C00FF] rounded-lg p-8 max-w-md w-full mx-4 shadow-[0_0_50px_rgba(140,0,255,0.5)] animate-modal-slide-in"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Question Icon */}
                        <div className="flex justify-center mb-4">
                            <div className="w-16 h-16 rounded-full bg-[#8C00FF]/20 flex items-center justify-center animate-pulse">
                                <svg className="w-10 h-10 text-[#8C00FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                        </div>

                        {/* Message */}
                        <h3
                            className="text-2xl font-bold mb-4 text-center text-[#8C00FF]"
                            style={{
                                textShadow: '0 0 20px rgba(140, 0, 255, 0.5)',
                                fontFamily: 'Doto, sans-serif',
                            }}
                        >
                            Confirm Favorite
                        </h3>
                        <p className="text-white text-center mb-2 font-medium">
                            Are you sure you want to favorite this song?
                        </p>
                        <div className="bg-black/50 border border-[#8C00FF]/30 rounded-lg p-4 mb-6">
                            <p className="text-white font-bold">{pendingSong.title}</p>
                            <p className="text-gray-300 text-sm">{pendingSong.artist}</p>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-4 justify-center">
                            <button
                                onClick={handleCancelFavorite}
                                className="px-6 py-2 bg-transparent border-2 border-gray-600 text-gray-300 rounded-lg hover:border-gray-500 transition-colors font-bold"
                            >
                                No
                            </button>
                            <button
                                onClick={handleConfirmFavorite}
                                className="px-6 py-2 bg-[#8C00FF] hover:bg-[#A033FF] text-white rounded-lg transition-colors font-bold"
                                style={{
                                    boxShadow: '0 0 20px rgba(140, 0, 255, 0.3)',
                                }}
                            >
                                Yes
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <form onSubmit={handleSearch} className="mb-6">
                <div className="flex gap-3">
                    <TextInput
                        type="text"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            // Reset hasSearched when user changes the query
                            if (hasSearched) {
                                setHasSearched(false);
                                setSongs([]);
                            }
                        }}
                        placeholder="Search for songs..."
                        className="flex-1 bg-black border-[#8C00FF]/30 text-white placeholder-gray-500 focus:border-[#8C00FF] focus:ring-2 focus:ring-[#8C00FF]/50"
                    />
                    <PrimaryButton type="submit" disabled={isSearching || !query.trim()}>
                        {isSearching ? (
                            <div className="flex items-center gap-2">
                                <span>Searching</span>
                                <div className="flex items-end gap-1 h-4">
                                    <div className="w-1 h-3 bg-black rounded animate-pulse" style={{ animationDelay: '0s' }}></div>
                                    <div className="w-1 h-4 bg-black rounded animate-pulse" style={{ animationDelay: '0.1s' }}></div>
                                    <div className="w-1 h-3 bg-black rounded animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                                    <div className="w-1 h-2 bg-black rounded animate-pulse" style={{ animationDelay: '0.3s' }}></div>
                                </div>
                            </div>
                        ) : (
                            'Search'
                        )}
                    </PrimaryButton>
                </div>
            </form>

            {/* Search Results */}
            {songs.length > 0 && (
                <div className="space-y-2 max-h-96 overflow-y-auto">
                    {songs.map((song) => {
                        const favorited = isFavorited(song);
                        const liked = isLiked(song);
                        
                        return (
                            <div
                                key={song.id}
                                className="p-4 bg-black/50 border border-[#8C00FF]/30 rounded-lg hover:border-[#8C00FF] hover:bg-[#8C00FF]/5 transition-all"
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
            )}

            {/* No results message - only show after a search has been performed */}
            {!isSearching && songs.length === 0 && query && hasSearched && (
                <div className="text-center py-8 text-gray-400">
                    <p>No songs found</p>
                    <p className="text-sm mt-2">Try a different search term</p>
                </div>
            )}
        </div>
    );
}

