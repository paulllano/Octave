<?php

namespace App\Http\Controllers;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    /**
     * Search for users by name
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
        $currentUserId = Auth::id();

        // Search users by name, exclude current user, only include users with favorite songs
        $users = User::where('name', 'like', "%{$query}%")
            ->where('id', '!=', $currentUserId) // Exclude current user
            ->whereNotNull('favorite_song_id') // Only users with favorite songs
            ->with('favoriteSong')
            ->limit($limit)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'favoriteSongNote' => $user->favorite_song_note,
                    'favoriteSong' => $user->favoriteSong ? [
                        'id' => $user->favoriteSong->id,
                        'title' => $user->favoriteSong->title,
                        'artist' => $user->favoriteSong->artist,
                        'album' => $user->favoriteSong->album,
                        'image_url' => $user->favoriteSong->image_url,
                        'preview_url' => $user->favoriteSong->preview_url,
                        'external_url' => $user->favoriteSong->external_url,
                        'api_id' => $user->favoriteSong->api_id,
                    ] : null,
                ];
            })
            ->filter(function ($user) {
                return $user['favoriteSong'] !== null;
            })
            ->values();

        return response()->json([
            'users' => $users->toArray(),
        ]);
    }

    /**
     * Get popular users (users with most liked songs or most viewed)
     * 
     * @param Request $request
     * @return \Illuminate\Http\JsonResponse
     */
    public function getPopular(Request $request)
    {
        $limit = $request->input('limit', 10);
        $currentUserId = Auth::id();

        // Get users with favorite songs, ordered by creation date (most recent first)
        // In the future, this could be ordered by profile views or interactions
        $users = User::whereNotNull('favorite_song_id')
            ->where('id', '!=', $currentUserId)
            ->with('favoriteSong')
            ->latest()
            ->limit($limit)
            ->get()
            ->map(function ($user) {
                return [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'favoriteSongNote' => $user->favorite_song_note,
                    'favoriteSong' => $user->favoriteSong ? [
                        'id' => $user->favoriteSong->id,
                        'title' => $user->favoriteSong->title,
                        'artist' => $user->favoriteSong->artist,
                        'album' => $user->favoriteSong->album,
                        'image_url' => $user->favoriteSong->image_url,
                        'preview_url' => $user->favoriteSong->preview_url,
                        'external_url' => $user->favoriteSong->external_url,
                        'api_id' => $user->favoriteSong->api_id,
                    ] : null,
                ];
            })
            ->filter(function ($user) {
                return $user['favoriteSong'] !== null;
            })
            ->values();

        return response()->json([
            'users' => $users->toArray(),
        ]);
    }

    /**
     * Get user profile with favorite song and liked songs
     * 
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function show($id)
    {
        $currentUser = Auth::user();
        $user = User::with(['favoriteSong', 'likedSongs'])
            ->findOrFail($id);

        // Check if current user has liked this user
        $isLiked = $currentUser->likedUsers()->where('liked_user_id', $id)->exists();

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'favoriteSongNote' => $user->favorite_song_note,
                'favoriteSong' => $user->favoriteSong ? [
                    'id' => $user->favoriteSong->id,
                    'title' => $user->favoriteSong->title,
                    'artist' => $user->favoriteSong->artist,
                    'album' => $user->favoriteSong->album,
                    'image_url' => $user->favoriteSong->image_url,
                    'preview_url' => $user->favoriteSong->preview_url,
                    'external_url' => $user->favoriteSong->external_url,
                    'api_id' => $user->favoriteSong->api_id,
                ] : null,
                'likedSongs' => $user->likedSongs()->latest('song_user.created_at')->get()->map(function ($song) {
                    return [
                        'id' => $song->id,
                        'title' => $song->title,
                        'artist' => $song->artist,
                        'album' => $song->album,
                        'image_url' => $song->image_url,
                        'preview_url' => $song->preview_url,
                        'external_url' => $song->external_url,
                        'api_id' => $song->api_id,
                    ];
                }),
            ],
            'isLiked' => $isLiked,
        ]);
    }

    /**
     * Like a user
     * 
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function like($id)
    {
        $currentUser = Auth::user();

        // Prevent users from liking themselves
        if ($currentUser->id == $id) {
            return response()->json(['message' => 'You cannot like yourself'], 400);
        }

        $likedUser = User::findOrFail($id);

        // Check if already liked
        if ($currentUser->likedUsers()->where('liked_user_id', $id)->exists()) {
            return response()->json(['message' => 'User already liked'], 400);
        }

        $currentUser->likedUsers()->attach($id);

        // Reload the relationship to get fresh data
        $likedUser->refresh();
        $likedUser->load('favoriteSong');
        
        // Only return user data if they have a favorite song
        $userData = null;
        if ($likedUser->favoriteSong) {
            $userData = [
                'id' => $likedUser->id,
                'name' => $likedUser->name,
                'favoriteSongNote' => $likedUser->favorite_song_note,
                'favoriteSong' => [
                    'id' => $likedUser->favoriteSong->id,
                    'title' => $likedUser->favoriteSong->title,
                    'artist' => $likedUser->favoriteSong->artist,
                    'image_url' => $likedUser->favoriteSong->image_url,
                ],
            ];
        }

        return response()->json([
            'message' => 'User liked successfully',
            'liked' => true,
            'user' => $userData,
        ]);
    }

    /**
     * Unlike a user
     * 
     * @param int $id
     * @return \Illuminate\Http\JsonResponse
     */
    public function unlike($id)
    {
        $currentUser = Auth::user();

        if (!$currentUser->likedUsers()->where('liked_user_id', $id)->exists()) {
            return response()->json(['message' => 'User not liked'], 400);
        }

        $currentUser->likedUsers()->detach($id);

        return response()->json([
            'message' => 'User unliked successfully',
            'liked' => false,
            'userId' => $id, // Return user ID so frontend can remove it
        ]);
    }

    /**
     * Get community stats
     * 
     * @return \Illuminate\Http\JsonResponse
     */
    public function getStats()
    {
        $totalUsers = User::whereNotNull('favorite_song_id')->count();
        $totalSongs = \App\Models\Song::count();
        $totalLikes = \DB::table('user_likes')->count();

        return response()->json([
            'stats' => [
                'totalUsers' => $totalUsers,
                'totalSongs' => $totalSongs,
                'totalLikes' => $totalLikes,
            ],
        ]);
    }
}

