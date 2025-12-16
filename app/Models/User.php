<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'email',
        'password',
        'favorite_song_id',
        'favorite_song_note',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password',
        'remember_token',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Get the user's favorite song.
     */
    public function favoriteSong(): BelongsTo
    {
        return $this->belongsTo(Song::class, 'favorite_song_id');
    }

    /**
     * Get the songs the user has liked.
     */
    public function likedSongs(): BelongsToMany
    {
        return $this->belongsToMany(Song::class, 'song_user')->withTimestamps();
    }

    /**
     * Get the users that this user has liked.
     */
    public function likedUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_likes', 'user_id', 'liked_user_id')->withTimestamps();
    }

    /**
     * Get the users that have liked this user.
     */
    public function likedByUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'user_likes', 'liked_user_id', 'user_id')->withTimestamps();
    }
}
