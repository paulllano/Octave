import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SongSearch from '@/Components/SongSearch';
import FavoriteSong from '@/Components/FavoriteSong';
import CoverFlowCarousel, { CoverFlowSongInfo } from '@/Components/CoverFlowCarousel';
import PrimaryButton from '@/Components/PrimaryButton';
import useAlbumArtColors from '@/Hooks/useAlbumArtColors';
import TypingText from '@/Components/TypingText';

export default function Music({ favoriteSong, favoriteSongNote, likedSongs }) {
    const [currentFavoriteSong, setCurrentFavoriteSong] = useState(favoriteSong);
    const [currentLikedSongs, setCurrentLikedSongs] = useState(likedSongs || []);
    const [currentCarouselSong, setCurrentCarouselSong] = useState(null);
    const { colors: likedBgColors } = useAlbumArtColors(currentCarouselSong?.image_url || null, 3);
    
    // State for smooth color transitions
    const [displayedColors, setDisplayedColors] = useState([]);
    const previousColorsRef = useRef([]);

    // Initialize carousel song when liked songs change
    useEffect(() => {
        if (currentLikedSongs.length > 0 && !currentCarouselSong) {
            setCurrentCarouselSong(currentLikedSongs[0]);
        } else if (currentLikedSongs.length === 0) {
            setCurrentCarouselSong(null);
        }
    }, [currentLikedSongs]);

    // Smooth color transition effect
    useEffect(() => {
        if (likedBgColors.length > 0) {
            // If we have previous colors, interpolate smoothly
            if (previousColorsRef.current.length > 0) {
                const duration = 1200; // 1.2 second transition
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
                    
                    // Easing function for smooth transition (ease-in-out)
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
                    
                    const interpolated = likedBgColors.map((newColor, index) => {
                        const oldColor = previousColorsRef.current[index] || newColor;
                        return interpolateColor(oldColor, newColor, progress);
                    });
                    
                    setDisplayedColors(interpolated);
                    
                    if (progress < 1) {
                        animationFrameId = requestAnimationFrame(animate);
                    } else {
                        setDisplayedColors(likedBgColors);
                        previousColorsRef.current = likedBgColors;
                    }
                };

                animationFrameId = requestAnimationFrame(animate);
                
                // Cleanup function
                return () => {
                    if (animationFrameId) {
                        cancelAnimationFrame(animationFrameId);
                    }
                };
            } else {
                // First time, no transition needed
                setDisplayedColors(likedBgColors);
                previousColorsRef.current = likedBgColors;
            }
        } else {
            // No colors, reset
            setDisplayedColors([]);
            previousColorsRef.current = [];
        }
    }, [likedBgColors]);

    // Handle setting favorite song
    const handleSetFavorite = async (song) => {
        try {
            if (song === null) {
                // Remove favorite song
                await axios.post(route('songs.favorite'), { song_id: null });
                setCurrentFavoriteSong(null);
            } else {
                await axios.post(route('songs.favorite'), { song_id: song.id });
                setCurrentFavoriteSong(song);
                // Reload page data to update theme immediately
                router.reload({ only: ['favoriteSong'] });
            }
        } catch (error) {
            console.error('Error setting favorite song:', error);
        }
    };

    // Handle removing favorite song
    const handleRemoveFavorite = async () => {
        try {
            await axios.post(route('songs.favorite'), { song_id: null });
            setCurrentFavoriteSong(null);
        } catch (error) {
            console.error('Error removing favorite song:', error);
        }
    };

    // Handle liking/unliking a song
    const handleLike = async (song) => {
        try {
            // Check if already liked
            const isLiked = currentLikedSongs.some(s => s.id === song.id);
            if (isLiked) {
                // Unlike the song
                await axios.post(route('songs.unlike'), { song_id: song.id });
                setCurrentLikedSongs(currentLikedSongs.filter(s => s.id !== song.id));
            } else {
                // Like the song
                await axios.post(route('songs.like'), { song_id: song.id });
                // Refresh liked songs from server to get complete data
                const response = await axios.get(route('songs.liked'));
                if (response.data && response.data.songs) {
                    setCurrentLikedSongs(response.data.songs);
                } else {
                    // Fallback: add the song to current list
                    setCurrentLikedSongs([...currentLikedSongs, song]);
                }
            }
        } catch (error) {
            console.error('Error liking/unliking song:', error);
            // Show error message to user
            alert('Failed to like/unlike song. Please try again.');
        }
    };

    // Handle removing liked song
    const handleRemoveLikedSong = async (songId) => {
        try {
            await axios.post(route('songs.unlike'), { song_id: songId });
            // Refresh from server to keep source of truth
            const response = await axios.get(route('songs.liked'));
            const updated = response.data?.songs || [];
            setCurrentLikedSongs(updated);
            setCurrentCarouselSong(updated.length > 0 ? updated[0] : null);
        } catch (error) {
            console.error('Error removing liked song:', error);
        }
    };

    return (
        <AuthenticatedLayout>
            <Head title="Profile - Music" />

            <div className="min-h-screen bg-black text-white relative overflow-hidden">
                {/* Static background */}
                <div className="absolute inset-0 opacity-5 z-0">
                    <div 
                        className="absolute top-1/4 left-1/4 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse"
                        style={{ backgroundColor: '#8C00FF' }}
                    ></div>
                    <div 
                        className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] rounded-full blur-3xl animate-pulse" 
                        style={{ 
                            animationDelay: '1s',
                            backgroundColor: '#8C00FF',
                        }}
                    ></div>
                </div>

                {/* Pulsating background light underneath content */}
                <div 
                    className="absolute top-1/2 left-1/2 w-full max-w-6xl h-[80%] rounded-full blur-3xl pointer-events-none animate-pulse-glow-subtle z-0"
                    style={{
                        transform: 'translate(-50%, -50%)',
                        backgroundColor: '#8C00FF',
                    }}
                ></div>

                {/* Main Content */}
                <div className="relative z-10 px-6 py-12 max-w-5xl mx-auto">
                    {/* Header */}
                    <div className="mb-12">
                        <h1
                            className="text-5xl md:text-7xl font-black mb-4 text-white"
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
                            <TypingText 
                                text="My Music Profile"
                                speed={80}
                                showCursor={true}
                                cursorChar="|"
                                style={{
                                    textShadow: `
                                        0 0 10px rgba(140, 0, 255, 0.8),
                                        0 0 20px rgba(140, 0, 255, 0.8),
                                        0 0 30px rgba(140, 0, 255, 0.8),
                                        0 0 40px rgba(140, 0, 255, 0.8),
                                        0 0 60px rgba(140, 0, 255, 0.8)
                                    `,
                                }}
                            />
                        </h1>
                        <p 
                            className="text-xl md:text-2xl text-white font-bold"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8),
                                    0 0 40px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        >
                            Manage your favorite song and liked songs
                        </p>
                    </div>

                    {/* Song Search Bar - Separate section */}
                    <div className="mb-8">
                        <SongSearch
                            onSongSelect={handleSetFavorite}
                            onSetFavorite={handleSetFavorite}
                            onLike={handleLike}
                            currentFavoriteSong={currentFavoriteSong}
                            likedSongs={currentLikedSongs}
                        />
                    </div>

                    {/* Favorite Song Section */}
                    <div 
                        className="bg-black/50 border-2 rounded-lg p-6 mb-8"
                        style={{
                            borderColor: 'rgba(140, 0, 255, 0.3)',
                            boxShadow: '0 0 20px rgba(140, 0, 255, 0.3)',
                        }}
                    >
                        <h2 
                            className="text-2xl font-bold text-white mb-6"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        >
                            Favorite Song
                        </h2>

                        {/* Current Favorite Song Display */}
                        <div>
                            {currentFavoriteSong ? (
                                <FavoriteSong
                                    favoriteSong={currentFavoriteSong}
                                    favoriteSongNote={favoriteSongNote}
                                    onSetFavorite={handleSetFavorite}
                                    onRemoveFavorite={handleRemoveFavorite}
                                />
                            ) : (
                                <div className="text-center py-8 text-gray-400">
                                    <p>No favorite song set yet</p>
                                    <p className="text-sm mt-2">Search for a song above to set it as your favorite</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Liked Songs Section */}
                    <div
                        className="border-2 rounded-lg p-6 transition-all duration-1000 ease-[cubic-bezier(0.4,0,0.2,1)]"
                        style={{
                            borderColor: displayedColors.length ? `rgba(255,255,255,0.18)` : 'rgba(140, 0, 255, 0.3)',
                            boxShadow: displayedColors.length ? '0 0 20px rgba(255,255,255,0.15)' : '0 0 20px rgba(140, 0, 255, 0.3)',
                            background: displayedColors.length
                                ? `
                                    radial-gradient(circle at 20% 20%, rgba(${displayedColors[0]?.match(/\d+/g)?.join(',') || '140,0,255'},0.35), transparent 55%),
                                    radial-gradient(circle at 80% 25%, rgba(${displayedColors[1]?.match(/\d+/g)?.join(',') || '100,100,100'},0.30), transparent 55%),
                                    linear-gradient(135deg,
                                        rgba(${displayedColors[0]?.match(/\d+/g)?.join(',') || '140,0,255'},0.22),
                                        rgba(${displayedColors[1]?.match(/\d+/g)?.join(',') || '120,80,120'},0.24),
                                        rgba(${displayedColors[2]?.match(/\d+/g)?.join(',') || '80,80,80'},0.26),
                                        rgba(0,0,0,0.7)
                                    )
                                  `
                                : 'linear-gradient(135deg, rgba(12,12,12,0.9), rgba(28,28,28,0.85))',
                        }}
                    >
                        <div className="flex items-center justify-between mb-6">
                            <h2 
                                className="text-2xl font-bold text-white"
                                style={{
                                    textShadow: `
                                        0 0 10px rgba(140, 0, 255, 0.8),
                                        0 0 20px rgba(140, 0, 255, 0.8),
                                        0 0 30px rgba(140, 0, 255, 0.8)
                                    `,
                                }}
                            >
                                Liked Songs ({currentLikedSongs.length})
                            </h2>
                        </div>

                        {currentLikedSongs.length > 0 ? (
                            <div className="relative overflow-hidden">
                                {/* 3D Cover Flow Carousel */}
                                <div className="min-h-[400px] mb-4 overflow-hidden">
                                    <CoverFlowCarousel
                                        key={`carousel-${currentLikedSongs.length}-${currentLikedSongs.map(s => s.id).join('-')}`}
                                        songs={currentLikedSongs}
                                        onSongClick={(song) => {
                                            // Optional: Handle song click (e.g., play song, show details)
                                            console.log('Selected song:', song);
                                        }}
                                        onIndexChange={(index, song) => {
                                            setCurrentCarouselSong(song);
                                        }}
                                    />
                                </div>
                                
                                {/* Song Info - Displayed below carousel */}
                                {currentCarouselSong && (
                                    <CoverFlowSongInfo 
                                        song={currentCarouselSong} 
                                        onRemove={() => handleRemoveLikedSong(currentCarouselSong.id)}
                                    />
                                )}
                                {!currentCarouselSong && currentLikedSongs.length > 0 && (
                                    <CoverFlowSongInfo 
                                        song={currentLikedSongs[0]} 
                                        onRemove={() => handleRemoveLikedSong(currentLikedSongs[0].id)}
                                    />
                                )}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-400">
                                <p>No liked songs yet</p>
                                <p className="text-sm mt-2">Like songs from the Dashboard to add them here</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}

