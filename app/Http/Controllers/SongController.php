<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\Song;
use App\Services\SpotifyService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class SongController extends Controller
{
    protected $spotifyService;

    public function __construct(SpotifyService $spotifyService)
    {
        $this->spotifyService = $spotifyService;
    }

    /**
     * Search for songs
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function search(Request $request)
    {
        $request->validate([
            'query' => 'required|string|min:1|max:100',
            'limit' => 'sometimes|integer|min:1|max:50',
        ]);

        $query = $request->input('query');
        $limit = $request->input('limit', 20);

        // Search using Spotify API
        $spotifyResults = $this->spotifyService->searchSongs($query, $limit);

        // If Spotify API returns results, get or create songs in database
        if (!empty($spotifyResults)) {
            $songs = collect($spotifyResults)
                ->map(function ($spotifyTrack) {
                    try {
                        return $this->spotifyService->getOrCreateSong($spotifyTrack);
                    } catch (\Exception $e) {
                        \Log::error('Error creating song from Spotify track', [
                            'error' => $e->getMessage(),
                            'track' => $spotifyTrack,
                        ]);
                        return null;
                    }
                })
                ->filter(function ($song) {
                    return $song !== null;
                })
                ->values();
        } else {
            // Fallback: Search in local database if Spotify API fails
            $songs = Song::where('title', 'like', "%{$query}%")
                ->orWhere('artist', 'like', "%{$query}%")
                ->limit($limit)
                ->get();
        }

        \Log::info('Song search completed', [
            'query' => $query,
            'spotify_results_count' => count($spotifyResults ?? []),
            'songs_count' => $songs->count(),
        ]);

        return response()->json([
            'songs' => $songs->toArray(),
        ]);
    }

    /**
     * Set user's favorite song
     * 
     * @param Request $request
     * @return \Illuminate\Http\RedirectResponse
     */
    public function setFavorite(Request $request)
    {
        $request->validate([
            'song_id' => 'nullable|exists:songs,id',
            'favorite_song_note' => 'nullable|string|max:500',
        ]);

        $user = Auth::user();
        
        // If song_id is null, remove favorite song
        if ($request->song_id === null) {
            $user->favorite_song_id = null;
            $user->favorite_song_note = null;
        } else {
            $user->favorite_song_id = $request->song_id;
            
            // Update note if provided
            if ($request->has('favorite_song_note')) {
                $user->favorite_song_note = $request->favorite_song_note;
            }
        }
        
        $user->save();

        return redirect()->back()->with('success', $request->song_id === null ? 'Favorite song removed!' : 'Favorite song updated!');
    }

    /**
     * Update user's favorite song note
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function updateFavoriteNote(Request $request)
    {
        $request->validate([
            'favorite_song_note' => 'nullable|string|max:500',
        ]);

        $user = Auth::user();
        $user->favorite_song_note = $request->favorite_song_note;
        $user->save();

        return response()->json([
            'message' => 'Note updated successfully',
            'favorite_song_note' => $user->favorite_song_note,
        ]);
    }

    /**
     * Like a song
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function like(Request $request)
    {
        $request->validate([
            'song_id' => 'required|exists:songs,id',
        ]);

        $user = Auth::user();
        $song = Song::findOrFail($request->song_id);

        // Check if already liked
        if ($user->likedSongs()->where('song_id', $song->id)->exists()) {
            return response()->json(['message' => 'Song already liked'], 400);
        }

        $user->likedSongs()->attach($song->id);

        return response()->json([
            'message' => 'Song liked successfully',
            'liked' => true,
        ]);
    }

    /**
     * Unlike a song
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function unlike(Request $request)
    {
        $request->validate([
            'song_id' => 'required|exists:songs,id',
        ]);

        $user = Auth::user();
        $song = Song::findOrFail($request->song_id);

        if (!$user->likedSongs()->where('song_id', $song->id)->exists()) {
            return response()->json(['message' => 'Song not liked'], 400);
        }

        $user->likedSongs()->detach($song->id);

        return response()->json([
            'message' => 'Song unliked successfully',
            'liked' => false,
        ]);
    }

    /**
     * Get user's favorite song
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function getFavorite()
    {
        $user = Auth::user();
        $favoriteSong = $user->favoriteSong;

        return response()->json([
            'song' => $favoriteSong,
        ]);
    }

    /**
     * Get user's liked songs
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function getLikedSongs()
    {
        $user = Auth::user();
        $likedSongs = $user->likedSongs()->latest('song_user.created_at')->get();

        return response()->json([
            'songs' => $likedSongs,
        ]);
    }
}
