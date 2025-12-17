import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import UserSearch from '@/Components/UserSearch';
import UserProfileModal from '@/Components/UserProfileModal';
import useCountAnimation from '@/Hooks/useCountAnimation';
import TypingText from '@/Components/TypingText';

// Stats Display Component with Counting Animation
function StatsDisplay({ stats }) {
    const animatedUsers = useCountAnimation(stats.totalUsers || 0, 2000);
    const animatedSongs = useCountAnimation(stats.totalSongs || 0, 2000);
    const animatedLikes = useCountAnimation(stats.totalLikes || 0, 2000);

    return (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <div 
                className="bg-black/50 border-2 rounded-lg p-6 text-center transition-all duration-300"
                style={{
                    borderColor: 'rgba(140, 0, 255, 0.3)',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                    e.currentTarget.style.boxShadow = 'none';
                }}
            >
                <div 
                    className="text-3xl font-bold text-white mb-2 transition-all duration-300"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.8),
                            0 0 30px rgba(140, 0, 255, 0.8)
                        `,
                    }}
                >
                    {animatedUsers.toLocaleString()}
                </div>
                <p className="text-gray-400 font-bold">Active Users</p>
            </div>
            <div 
                className="bg-black/50 border-2 rounded-lg p-6 text-center transition-all duration-300"
                style={{
                    borderColor: 'rgba(140, 0, 255, 0.3)',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                    e.currentTarget.style.boxShadow = 'none';
                }}
            >
                <div 
                    className="text-3xl font-bold text-white mb-2 transition-all duration-300"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.8),
                            0 0 30px rgba(140, 0, 255, 0.8)
                        `,
                    }}
                >
                    {animatedSongs.toLocaleString()}
                </div>
                <p className="text-gray-400 font-bold">Songs Discovered</p>
            </div>
            <div 
                className="bg-black/50 border-2 rounded-lg p-6 text-center transition-all duration-300"
                style={{
                    borderColor: 'rgba(140, 0, 255, 0.3)',
                }}
                onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                    e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                }}
                onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                    e.currentTarget.style.boxShadow = 'none';
                }}
            >
                <div 
                    className="text-3xl font-bold text-white mb-2 transition-all duration-300"
                    style={{
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.8),
                            0 0 30px rgba(140, 0, 255, 0.8)
                        `,
                    }}
                >
                    {animatedLikes.toLocaleString()}
                </div>
                <p className="text-gray-400 font-bold">Total Likes</p>
            </div>
        </div>
    );
}

export default function Dashboard({ likedUsers: initialLikedUsers = [], allLikedUsers: initialAllLikedUsers = [], stats = {} }) {
    const { auth } = usePage().props;
    const currentUserId = auth?.user?.id;
    
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [showLikedUsersModal, setShowLikedUsersModal] = useState(false);
    const [recentlyViewed, setRecentlyViewed] = useState([]);
    const [likedUsers, setLikedUsers] = useState(initialLikedUsers);
    const [allLikedUsers, setAllLikedUsers] = useState(initialAllLikedUsers);
    const [currentStats, setCurrentStats] = useState(stats);
    
    // Animated counts for sections
    const animatedLikedUsersCount = useCountAnimation(allLikedUsers?.length || 0, 1500);
    const animatedRecentlyViewedCount = useCountAnimation(recentlyViewed.length, 1500);

    // Load recently viewed users from localStorage (user-specific)
    useEffect(() => {
        if (!currentUserId) return;
        
        const storageKey = `recentlyViewedUsers_${currentUserId}`;
        const stored = localStorage.getItem(storageKey);
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                setRecentlyViewed(parsed.slice(0, 5)); // Keep only last 5
            } catch (e) {
                console.error('Error parsing recently viewed users:', e);
            }
        } else {
            // Clear any old shared storage if it exists (migration)
            const oldStorage = localStorage.getItem('recentlyViewedUsers');
            if (oldStorage) {
                localStorage.removeItem('recentlyViewedUsers');
            }
        }
    }, [currentUserId]);

    // Function to fetch updated stats from backend
    const fetchStats = async () => {
        try {
            const response = await axios.get(route('users.stats'));
            if (response.data && response.data.stats) {
                setCurrentStats(response.data.stats);
            }
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    // Update stats when props change (e.g., when navigating back to Dashboard)
    useEffect(() => {
        if (stats && Object.keys(stats).length > 0) {
            setCurrentStats(stats);
        }
    }, [stats]);

    // Periodic stats refresh (every 30 seconds) as fallback
    useEffect(() => {
        const interval = setInterval(() => {
            fetchStats();
        }, 30000); // 30 seconds

        return () => clearInterval(interval);
    }, []);

    // Handle user selection - open modal
    const handleUserSelect = (user, audio) => {
        if (!currentUserId) return;
        
        setSelectedUserId(user.id);
        setIsModalOpen(true);
        
        // Store in recently viewed (user-specific)
        const storageKey = `recentlyViewedUsers_${currentUserId}`;
        const stored = localStorage.getItem(storageKey);
        let viewed = stored ? JSON.parse(stored) : [];
        
        // Remove if already exists
        viewed = viewed.filter(u => u.id !== user.id);
        
        // Add to beginning
        viewed.unshift({
            id: user.id,
            name: user.name,
            favoriteSong: user.favoriteSong ? {
                id: user.favoriteSong.id,
                title: user.favoriteSong.title,
                artist: user.favoriteSong.artist,
                image_url: user.favoriteSong.image_url,
            } : null,
        });
        
        // Keep only last 10
        viewed = viewed.slice(0, 10);
        localStorage.setItem(storageKey, JSON.stringify(viewed));
        setRecentlyViewed(viewed.slice(0, 5));
    };

    // Handle closing modal
    const handleCloseModal = () => {
        setIsModalOpen(false);
        setSelectedUserId(null);
    };

    // Handle user liked - add to liked users list
    const handleUserLiked = (userData) => {
        // Only add if user data exists and has a favorite song
        if (!userData || !userData.favoriteSong) return;
        
        // Check if user already exists in the list
        const exists = allLikedUsers.some(u => u.id === userData.id);
        if (exists) return;
        
        // Add to all liked users (at the beginning since it's the most recent)
        const updatedAllLikedUsers = [userData, ...allLikedUsers];
        setAllLikedUsers(updatedAllLikedUsers);
        
        // Update the displayed liked users (first 3)
        setLikedUsers(updatedAllLikedUsers.slice(0, 3));
        
        // Update stats after liking a user
        fetchStats();
    };

    // Handle user unliked - remove from liked users list
    const handleUserUnliked = (userId) => {
        // Remove from all liked users
        const updatedAllLikedUsers = allLikedUsers.filter(u => u.id !== userId);
        setAllLikedUsers(updatedAllLikedUsers);
        
        // Update the displayed liked users (first 3)
        setLikedUsers(updatedAllLikedUsers.slice(0, 3));
        
        // Update stats after unliking a user
        fetchStats();
    };

    // Enhanced UserSearch that opens modal on click
    const EnhancedUserSearch = () => {
        const [query, setQuery] = useState('');
        const [suggestions, setSuggestions] = useState([]);
        const [showSuggestions, setShowSuggestions] = useState(false);

        // Load suggestions as user types
        useEffect(() => {
            if (query.trim().length >= 2) {
                const timeout = setTimeout(async () => {
                    try {
                        const response = await axios.get(route('users.search'), {
                            params: { query: query.trim(), limit: 5 }
                        });
                        setSuggestions(response.data.users || []);
                        setShowSuggestions(true);
                    } catch (error) {
                        console.error('Error fetching suggestions:', error);
                        setSuggestions([]);
                    }
                }, 300); // Debounce 300ms

                return () => clearTimeout(timeout);
            } else {
                setSuggestions([]);
                setShowSuggestions(false);
            }
        }, [query]);

        return (
            <div className="relative">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search for users..."
                    className="w-full px-4 py-3 bg-black/50 border-2 rounded-lg text-white placeholder-gray-500 focus:ring-2 transition-all"
                    style={{
                        borderColor: 'rgba(140, 0, 255, 0.3)',
                        textShadow: `
                            0 0 10px rgba(140, 0, 255, 0.8),
                            0 0 20px rgba(140, 0, 255, 0.8)
                        `,
                    }}
                    onFocus={(e) => {
                        e.currentTarget.style.borderColor = '#8C00FF';
                        e.currentTarget.style.boxShadow = '0 0 0 2px rgba(140, 0, 255, 0.3)';
                        if (query.trim().length >= 2) setShowSuggestions(true);
                    }}
                    onBlur={(e) => {
                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                        e.currentTarget.style.boxShadow = 'none';
                        setTimeout(() => setShowSuggestions(false), 200);
                    }}
                />
                
                {/* Suggestions Dropdown */}
                {showSuggestions && suggestions.length > 0 && (
                    <div 
                        className="absolute z-50 w-full mt-2 bg-black/95 border-2 rounded-lg shadow-lg max-h-64 overflow-y-auto"
                        style={{
                            borderColor: 'rgba(140, 0, 255, 0.5)',
                        }}
                    >
                        {suggestions.map((user) => (
                            <div
                                key={user.id}
                                onClick={() => {
                                    handleUserSelect(user, null);
                                    setQuery('');
                                    setShowSuggestions(false);
                                }}
                                className="p-3 cursor-pointer border-b last:border-b-0 transition-all"
                                style={{
                                    borderColor: 'rgba(140, 0, 255, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.backgroundColor = 'transparent';
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm flex-shrink-0"
                                        style={{
                                            background: `linear-gradient(135deg, #8C00FF, #8C00FF)`,
                                            color: 'white',
                                        }}
                                    >
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p 
                                            className="text-white font-bold truncate"
                                            style={{
                                                textShadow: `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.8)
                                                `,
                                            }}
                                        >
                                            {user.name}
                                        </p>
                                        {user.favoriteSong && (
                                            <p className="text-gray-400 text-xs truncate">
                                                {user.favoriteSong.title} - {user.favoriteSong.artist}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        );
    };

    return (
        <AuthenticatedLayout>
            <Head title="Dashboard" />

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
                <div className="relative z-10 px-6 py-12 max-w-7xl mx-auto">
                    {/* Header */}
                    <div className="text-center mb-12">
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
                                text="Discover Users"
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
                            Find and explore what others are listening to
                        </p>
                    </div>

                    {/* Community Stats */}
                    {currentStats && Object.keys(currentStats).length > 0 && (
                        <StatsDisplay stats={currentStats} />
                    )}

                    {/* Main Search Section */}
                    <div 
                        className="bg-black/50 border-2 rounded-lg p-8 mb-12"
                        style={{
                            borderColor: 'rgba(140, 0, 255, 0.3)',
                            boxShadow: '0 0 20px rgba(140, 0, 255, 0.3)',
                        }}
                    >
                        <h2 
                            className="text-2xl font-bold mb-6 text-white"
                            style={{
                                textShadow: `
                                    0 0 10px rgba(140, 0, 255, 0.8),
                                    0 0 20px rgba(140, 0, 255, 0.8),
                                    0 0 30px rgba(140, 0, 255, 0.8)
                                `,
                            }}
                        >
                            Search Users
                        </h2>
                        <EnhancedUserSearch />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Liked Users Section */}
                        {likedUsers && likedUsers.length > 0 && (
                            <div 
                                className="bg-black/50 border-2 rounded-lg p-6 transition-all duration-300"
                                style={{
                                    borderColor: 'rgba(140, 0, 255, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                    e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h2 
                                        className="text-xl font-bold text-white"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8)
                                            `,
                                        }}
                                    >
                                        Liked Users
                                    </h2>
                                    <div 
                                        className="text-2xl font-bold text-white"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8)
                                            `,
                                        }}
                                    >
                                        {animatedLikedUsersCount}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    {likedUsers.map((user, index) => (
                                        <div
                                            key={user.id}
                                            onClick={() => handleUserSelect(user, null)}
                                            className="flex items-center gap-3 p-3 bg-black/30 rounded-lg border cursor-pointer transition-all duration-300 slide-in-left"
                                            style={{
                                                animationDelay: `${index * 0.1}s`,
                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                                e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                                e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
                                                e.currentTarget.style.boxShadow = 'none';
                                            }}
                                        >
                                            <div
                                                className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
                                                style={{
                                                    background: `linear-gradient(135deg, #8C00FF, #8C00FF)`,
                                                    color: 'white',
                                                }}
                                            >
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p 
                                                    className="text-white font-bold truncate"
                                                    style={{
                                                        textShadow: `
                                                            0 0 10px rgba(140, 0, 255, 0.8),
                                                            0 0 20px rgba(140, 0, 255, 0.6)
                                                        `,
                                                    }}
                                                >
                                                    {user.name}
                                                </p>
                                                {user.favoriteSong && (
                                                    <p className="text-gray-400 text-sm truncate">
                                                        {user.favoriteSong.title}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                                {allLikedUsers && allLikedUsers.length > 3 && (
                                    <button
                                        onClick={() => setShowLikedUsersModal(true)}
                                        className="mt-4 w-full py-2 font-bold rounded-lg transition-all"
                                        style={{
                                            backgroundColor: 'rgba(140, 0, 255, 0.1)',
                                            borderColor: 'rgba(140, 0, 255, 0.5)',
                                            color: '#8C00FF',
                                            border: '1px solid',
                                        }}
                                        onMouseEnter={(e) => {
                                            e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.2)';
                                        }}
                                        onMouseLeave={(e) => {
                                            e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                        }}
                                    >
                                        See More ({allLikedUsers.length - 3} more)
                                    </button>
                                )}
                            </div>
                        )}
                        
                        {/* Empty state if no liked users */}
                        {(!likedUsers || likedUsers.length === 0) && (
                            <div 
                                className="bg-black/50 border-2 rounded-lg p-6 transition-all duration-300"
                                style={{
                                    borderColor: 'rgba(140, 0, 255, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                    e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <h2 
                                    className="text-xl font-bold mb-4 text-white"
                                    style={{
                                        textShadow: `
                                            0 0 10px rgba(140, 0, 255, 0.8),
                                            0 0 20px rgba(140, 0, 255, 0.8),
                                            0 0 30px rgba(140, 0, 255, 0.8)
                                        `,
                                    }}
                                >
                                    Liked Users
                                </h2>
                                <div className="text-center py-8 text-gray-400">
                                    <p>No liked users yet</p>
                                    <p className="text-sm mt-2">Like users from their profiles to see them here</p>
                                </div>
                            </div>
                        )}

                        {/* Recently Viewed Section */}
                        {recentlyViewed.length > 0 && (
                            <div 
                                className="bg-black/50 border-2 rounded-lg p-6 transition-all duration-300"
                                style={{
                                    borderColor: 'rgba(140, 0, 255, 0.3)',
                                }}
                                onMouseEnter={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                    e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                                }}
                                onMouseLeave={(e) => {
                                    e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                    e.currentTarget.style.boxShadow = 'none';
                                }}
                            >
                                <div className="flex items-center justify-between mb-4">
                                    <h2 
                                        className="text-xl font-bold text-white"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8)
                                            `,
                                        }}
                                    >
                                        Recently Viewed
                                    </h2>
                                    <div 
                                        className="text-2xl font-bold text-white"
                                        style={{
                                            textShadow: `
                                                0 0 10px rgba(140, 0, 255, 0.8),
                                                0 0 20px rgba(140, 0, 255, 0.8),
                                                0 0 30px rgba(140, 0, 255, 0.8)
                                            `,
                                        }}
                                    >
                                        {animatedRecentlyViewedCount}
                                    </div>
                                </div>
                                <div className="space-y-3">
                                    {recentlyViewed.map((user, index) => (
                                        <div
                                            key={user.id}
                                            onClick={() => handleUserSelect(user, null)}
                                            className="flex items-center gap-3 p-3 bg-black/30 rounded-lg border cursor-pointer transition-all duration-300 slide-in-right"
                                            style={{
                                                animationDelay: `${index * 0.1}s`,
                                                borderColor: 'rgba(140, 0, 255, 0.3)',
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                                e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                                e.currentTarget.style.boxShadow = '0 0 20px rgba(140, 0, 255, 0.3)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                                e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
                                                e.currentTarget.style.boxShadow = 'none';
                                            }}
                                        >
                                            <div
                                                className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
                                                style={{
                                                    background: `linear-gradient(135deg, #8C00FF, #8C00FF)`,
                                                    color: 'white',
                                                }}
                                            >
                                                {user.name.charAt(0).toUpperCase()}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <p 
                                                    className="text-white font-bold truncate"
                                                    style={{
                                                        textShadow: `
                                                            0 0 10px rgba(140, 0, 255, 0.8),
                                                            0 0 20px rgba(140, 0, 255, 0.8)
                                                        `,
                                                    }}
                                                >
                                                    {user.name}
                                                </p>
                                                {user.favoriteSong && (
                                                    <p className="text-gray-400 text-sm truncate">
                                                        {user.favoriteSong.title}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* User Profile Modal */}
            <UserProfileModal
                userId={selectedUserId}
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                onUserLiked={handleUserLiked}
                onUserUnliked={handleUserUnliked}
            />

            {/* Liked Users Modal */}
            {showLikedUsersModal && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-sm animate-fade-in">
                    <div 
                        className="relative bg-black border-2 rounded-lg p-8 max-w-2xl w-full mx-4 animate-modal-slide-in max-h-[80vh] overflow-hidden flex flex-col"
                        style={{
                            borderColor: '#8C00FF',
                            boxShadow: '0 0 50px rgba(140, 0, 255, 0.5)',
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Close Button */}
                        <button
                            onClick={() => setShowLikedUsersModal(false)}
                            className="absolute top-4 right-4 text-gray-400 transition-colors z-10"
                            onMouseEnter={(e) => {
                                e.currentTarget.style.color = '#8C00FF';
                            }}
                            onMouseLeave={(e) => {
                                e.currentTarget.style.color = 'gray';
                            }}
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>

                        {/* Header */}
                        <h2 
                            className="text-2xl font-bold mb-6 text-center"
                            style={{
                                color: '#8C00FF',
                                textShadow: '0 0 20px rgba(140, 0, 255, 0.8)',
                                fontFamily: 'Doto, sans-serif',
                            }}
                        >
                            All Liked Users ({allLikedUsers ? allLikedUsers.length : 0})
                        </h2>

                        {/* Users List */}
                        <div className="flex-1 overflow-y-auto space-y-3 pr-2">
                            {allLikedUsers && allLikedUsers.length > 0 ? allLikedUsers.map((user) => (
                                <div
                                    key={user.id}
                                    onClick={() => {
                                        handleUserSelect(user, null);
                                        setShowLikedUsersModal(false);
                                    }}
                                    className="flex items-center gap-3 p-3 bg-black/30 rounded-lg border cursor-pointer transition-all"
                                    style={{
                                        borderColor: 'rgba(140, 0, 255, 0.3)',
                                    }}
                                    onMouseEnter={(e) => {
                                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.5)';
                                        e.currentTarget.style.backgroundColor = 'rgba(140, 0, 255, 0.1)';
                                    }}
                                    onMouseLeave={(e) => {
                                        e.currentTarget.style.borderColor = 'rgba(140, 0, 255, 0.3)';
                                        e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.3)';
                                    }}
                                >
                                    <div
                                        className="w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg flex-shrink-0"
                                        style={{
                                            background: `linear-gradient(135deg, #8C00FF, #8C00FF)`,
                                            color: 'white',
                                        }}
                                    >
                                        {user.name.charAt(0).toUpperCase()}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <p 
                                            className="text-white font-bold truncate"
                                            style={{
                                                textShadow: `
                                                    0 0 10px rgba(140, 0, 255, 0.8),
                                                    0 0 20px rgba(140, 0, 255, 0.8)
                                                `,
                                            }}
                                        >
                                            {user.name}
                                        </p>
                                        {user.favoriteSong && (
                                            <p className="text-gray-400 text-sm truncate">
                                                {user.favoriteSong.title}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )) : (
                                <div className="text-center py-8 text-gray-400">
                                    <p>No liked users</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </AuthenticatedLayout>
    );
}
