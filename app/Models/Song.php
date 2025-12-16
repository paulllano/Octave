<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;

class Song extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'title',
        'artist',
        'album',
        'preview_url',
        'image_url',
        'api_id',
        'api_provider',
        'duration_ms',
        'external_url',
    ];

    /**
     * The users who have liked this song.
     */
    public function likedByUsers(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'song_user')->withTimestamps();
    }

    /**
     * The users who have this as their favorite song.
     */
    public function favoritedByUsers()
    {
        return $this->hasMany(User::class, 'favorite_song_id');
    }
}
