import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import axios from 'axios';
import useAlbumArtColors from '@/Hooks/useAlbumArtColors';

export default function LikedSongs({ likedSongs: propLikedSongs = [], onSongSelect }) {
    const [likedSongs, setLikedSongs] = useState(propLikedSongs);
    const [loading, setLoading] = useState(false);
    const [selectedSongId, setSelectedSongId] = useState(null);

    useEffect(() => {
        if (propLikedSongs && propLikedSongs.length > 0) {
            setLikedSongs(propLikedSongs);
        }
    }, [propLikedSongs]);

    const loadLikedSongs = async () => {
        setLoading(true);
        try {
            const response = await axios.get(route('songs.liked'));
            setLikedSongs(response.data.songs || []);
        } catch (error) {
            console.error('Error loading liked songs:', error);
        } finally {
            setLoading(false);
        }
    };

    // Helpers for color handling
    const toRgba = (rgbString, alpha, fallback = 'rgba(140, 0, 255, 0.6)') => {
        if (!rgbString) return fallback;
        const match = rgbString.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) return fallback;
        const [, r, g, b] = match;
        return `rgba(${r}, ${g}, ${b}, ${alpha})`;
    };

    const boostColor = (rgbString, boost = 1.2) => {
        const match = rgbString?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
        if (!match) return rgbString || 'rgb(60, 60, 60)';
        let [r, g, b] = match.slice(1).map(Number);
        r = Math.min(235, r * boost);
        g = Math.min(235, g * boost);
        b = Math.min(235, b * boost);
        return `rgb(${Math.round(r)}, ${Math.round(g)}, ${Math.round(b)})`;
    };

    const pickGlowColor = (albumColors = []) => {
        const isTooBright = (rgbStr) => {
            const m = rgbStr?.match(/rgb\((\d+)\s*,\s*(\d+)\s*,\s*(\d+)\)/i);
            if (!m) return false;
            const vals = m.slice(1).map(Number);
            const avg = (vals[0] + vals[1] + vals[2]) / 3;
            return avg > 200;
        };
        let candidate = albumColors[0];
        if (isTooBright(candidate) && albumColors[1] && !isTooBright(albumColors[1])) candidate = albumColors[1];
        else if (isTooBright(candidate) && albumColors[2]) candidate = albumColors[2];
        if (!candidate) candidate = 'rgb(140, 0, 255)';
        return boostColor(candidate, 1.05);
    };

    const handleUnlike = async (songId) => {
        try {
            await axios.post(route('songs.unlike'), { song_id: songId });
            // Remove from local state immediately for better UX
            setLikedSongs(likedSongs.filter(song => song.id !== songId));
        } catch (error) {
            console.error('Error unliking song:', error);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-8 text-gray-400">
                <p>Loading...</p>
            </div>
        );
    }

    if (likedSongs.length === 0) {
        return (
            <div className="text-center py-8">
                <p className="text-gray-400">No liked songs yet</p>
                <p className="text-gray-500 text-sm mt-2">Start liking songs to see them here!</p>
            </div>
        );
    }

    return (
        <div className="space-y-3 max-h-96 overflow-y-auto">
            {/* Animations for gradient/pulse */}
            <style>{`
                @keyframes likedGradientShift {
                    0% { background-position: 0% 50%; }
                    50% { background-position: 100% 50%; }
                    100% { background-position: 0% 50%; }
                }
                @keyframes likedPulse {
                    0%, 100% { transform: scale(1); }
                    50% { transform: scale(1.01); }
                }
            `}</style>

            {likedSongs.map((song) => (
                <LikedSongCard
                    key={song.id}
                    song={song}
                    selected={selectedSongId === song.id}
                    onSelect={(s) => {
                        setSelectedSongId(s.id);
                        onSongSelect && onSongSelect(s);
                    }}
                    onUnlike={handleUnlike}
                    pickGlowColor={pickGlowColor}
                    toRgba={toRgba}
                    boostColor={boostColor}
                />
            ))}
        </div>
    );
}

function LikedSongCard({ song, selected, onSelect, onUnlike, pickGlowColor, toRgba, boostColor }) {
    const { colors: albumColors } = useAlbumArtColors(song.image_url || null, 3);
    const glow = pickGlowColor(albumColors);
    const bgStyle =
        albumColors.length > 0
            ? {
                  background: `linear-gradient(135deg, ${toRgba(boostColor(albumColors[0]), 0.55)}, ${toRgba(boostColor(albumColors[1]), 0.42)}, ${toRgba(boostColor(albumColors[2]), 0.3)}, rgba(0,0,0,0.7))`,
                  backgroundSize: '200% 200%',
                  borderColor: toRgba(glow, 0.7, 'rgba(140,0,255,0.6)'),
                  boxShadow: selected
                      ? `0 0 24px ${toRgba(glow, 0.35, 'rgba(140,0,255,0.35)')}`
                      : `0 0 12px ${toRgba(glow, 0.18, 'rgba(140,0,255,0.2)')}`,
                  animation: selected ? 'likedGradientShift 10s ease infinite, likedPulse 6s ease-in-out infinite' : undefined,
              }
            : {};

    const buttonStyle = {
        backgroundColor: toRgba(glow, 0.16, 'rgba(140,0,255,0.16)'),
        borderColor: toRgba(glow, 0.5, 'rgba(140,0,255,0.4)'),
        color: toRgba(glow, 0.9, 'rgba(255,255,255,0.9)'),
        boxShadow: selected ? `0 0 12px ${toRgba(glow, 0.3, 'rgba(140,0,255,0.3)')}` : undefined,
    };

    return (
        <div
            className={`p-4 rounded-lg transition-all cursor-pointer bg-black/50 border border-[#8C00FF]/30 hover:border-[#8C00FF]/60 hover:bg-black/60`}
            style={bgStyle}
            onClick={() => onSelect && onSelect(song)}
        >
            <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 flex-1">
                    {song.image_url && (
                        <img
                            src={song.image_url}
                            alt={song.title}
                            className={`w-16 h-16 rounded object-cover border transition-all ${selected ? 'scale-[1.03]' : ''}`}
                            style={{
                                borderColor: glow,
                                boxShadow: selected
                                    ? `0 0 12px ${toRgba(glow, 0.35, 'rgba(140,0,255,0.35)')}`
                                    : undefined,
                            }}
                        />
                    )}
                    <div className="flex-1">
                        <h4 className="text-white font-bold">{song.title}</h4>
                        <p className="text-gray-300 text-sm">{song.artist}</p>
                    </div>
                </div>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onUnlike && onUnlike(song.id);
                    }}
                    className="px-4 py-2 rounded border text-sm transition-all"
                    style={buttonStyle}
                >
                    Unlike
                </button>
            </div>
        </div>
    );
}

