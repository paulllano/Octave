<?php

namespace Tests;

use App\Models\Song;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class DatabaseRelationshipsTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_can_have_favorite_song(): void
    {
        $user = User::factory()->create();
        $song = Song::factory()->create();

        $user->favoriteSong()->associate($song);
        $user->save();

        $this->assertNotNull($user->favoriteSong);
        $this->assertEquals($song->id, $user->favoriteSong->id);
    }

    public function test_user_can_like_songs(): void
    {
        $user = User::factory()->create();
        $song1 = Song::factory()->create();
        $song2 = Song::factory()->create();

        $user->likedSongs()->attach($song1->id);
        $user->likedSongs()->attach($song2->id);

        $this->assertCount(2, $user->likedSongs);
        $this->assertTrue($user->likedSongs->contains($song1));
        $this->assertTrue($user->likedSongs->contains($song2));
    }

    public function test_song_can_be_liked_by_multiple_users(): void
    {
        $song = Song::factory()->create();
        $user1 = User::factory()->create();
        $user2 = User::factory()->create();

        $user1->likedSongs()->attach($song->id);
        $user2->likedSongs()->attach($song->id);

        $this->assertCount(2, $song->likedByUsers);
        $this->assertTrue($song->likedByUsers->contains($user1));
        $this->assertTrue($song->likedByUsers->contains($user2));
    }

    public function test_user_cannot_like_same_song_twice(): void
    {
        $user = User::factory()->create();
        $song = Song::factory()->create();

        $user->likedSongs()->attach($song->id);
        
        // Attempting to attach again should not create duplicate
        try {
            $user->likedSongs()->attach($song->id);
        } catch (\Exception $e) {
            // Expected: unique constraint violation
        }

        $this->assertCount(1, $user->likedSongs);
    }
}

