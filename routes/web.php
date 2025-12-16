<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SongController;
use App\Http\Controllers\UserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

Route::get('/', function () {
    // Get users with favorite songs for community showcase (3 random users)
    $communityUsers = \App\Models\User::whereNotNull('favorite_song_id')
        ->with('favoriteSong')
        ->inRandomOrder()
        ->limit(3)
        ->get()
        ->map(function ($user) {
            return [
                'id' => $user->id,
                'name' => $user->name,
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

    return Inertia::render('Home', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'communityUsers' => $communityUsers,
    ]);
});

Route::get('/dashboard', function () {
    $user = auth()->user();
    
    // Get liked users (users that the current user has liked)
    // Only include users who have a favorite song set
    $allLikedUsers = $user->likedUsers()
        ->whereNotNull('favorite_song_id')
        ->with('favoriteSong')
        ->orderBy('user_likes.created_at', 'desc')
        ->get()
        ->map(function ($u) {
            return [
                'id' => $u->id,
                'name' => $u->name,
                'favoriteSongNote' => $u->favorite_song_note,
                'favoriteSong' => $u->favoriteSong ? [
                    'id' => $u->favoriteSong->id,
                    'title' => $u->favoriteSong->title,
                    'artist' => $u->favoriteSong->artist,
                    'image_url' => $u->favoriteSong->image_url,
                ] : null,
            ];
        })
        ->filter(fn($u) => $u['favoriteSong'] !== null)
        ->values();
    
    // Show only first 3 in main dashboard
    $likedUsers = $allLikedUsers->take(3);
    
    // Get community stats
    $stats = [
        'totalUsers' => \App\Models\User::whereNotNull('favorite_song_id')->count(),
        'totalSongs' => \App\Models\Song::count(),
        'totalLikes' => \DB::table('user_likes')->count(),
    ];
    
    return Inertia::render('Dashboard', [
        'likedUsers' => $likedUsers,
        'allLikedUsers' => $allLikedUsers,
        'stats' => $stats,
    ]);
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
    
    // Profile page for managing favorite song and liked songs
    Route::get('/profile/music', function () {
        $user = auth()->user();
        return Inertia::render('Profile/Music', [
            'favoriteSong' => $user->favoriteSong,
            'favoriteSongNote' => $user->favorite_song_note,
            'likedSongs' => $user->likedSongs()->latest('song_user.created_at')->get(),
        ]);
    })->name('profile.music');
    
    // Song routes
    Route::prefix('songs')->name('songs.')->group(function () {
        Route::get('/search', [SongController::class, 'search'])->name('search');
        Route::post('/favorite', [SongController::class, 'setFavorite'])->name('favorite');
        Route::patch('/favorite/note', [SongController::class, 'updateFavoriteNote'])->name('favorite.note');
        Route::post('/like', [SongController::class, 'like'])->name('like');
        Route::post('/unlike', [SongController::class, 'unlike'])->name('unlike');
        Route::get('/favorite', [SongController::class, 'getFavorite'])->name('getFavorite');
        Route::get('/liked', [SongController::class, 'getLikedSongs'])->name('liked');
    });
    
    // User routes
    Route::prefix('users')->name('users.')->group(function () {
        Route::get('/search', [UserController::class, 'search'])->name('search');
        Route::get('/popular', [UserController::class, 'getPopular'])->name('popular');
        Route::get('/stats', [UserController::class, 'getStats'])->name('stats');
        Route::post('/{id}/like', [UserController::class, 'like'])->name('like');
        Route::post('/{id}/unlike', [UserController::class, 'unlike'])->name('unlike');
        Route::get('/{id}', [UserController::class, 'show'])->name('show');
    });
});

require __DIR__.'/auth.php';
