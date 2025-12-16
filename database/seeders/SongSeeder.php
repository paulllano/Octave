<?php

namespace Database\Seeders;

use App\Models\Song;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class SongSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $songs = [
            [
                'title' => 'Bohemian Rhapsody',
                'artist' => 'Queen',
                'album' => 'A Night at the Opera',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3', // Placeholder preview
                'image_url' => 'https://via.placeholder.com/300/8C00FF/FFFFFF?text=Queen',
                'api_id' => 'spotify_test_001',
                'api_provider' => 'spotify',
                'duration_ms' => 355000, // 5:55
                'external_url' => 'https://open.spotify.com/track/test001',
            ],
            [
                'title' => 'Stairway to Heaven',
                'artist' => 'Led Zeppelin',
                'album' => 'Led Zeppelin IV',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
                'image_url' => 'https://via.placeholder.com/300/3EC70B/FFFFFF?text=Led+Zeppelin',
                'api_id' => 'spotify_test_002',
                'api_provider' => 'spotify',
                'duration_ms' => 482000, // 8:02
                'external_url' => 'https://open.spotify.com/track/test002',
            ],
            [
                'title' => 'Hotel California',
                'artist' => 'Eagles',
                'album' => 'Hotel California',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
                'image_url' => 'https://via.placeholder.com/300/8C00FF/FFFFFF?text=Eagles',
                'api_id' => 'spotify_test_003',
                'api_provider' => 'spotify',
                'duration_ms' => 391000, // 6:31
                'external_url' => 'https://open.spotify.com/track/test003',
            ],
            [
                'title' => 'Sweet Child O\' Mine',
                'artist' => 'Guns N\' Roses',
                'album' => 'Appetite for Destruction',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
                'image_url' => 'https://via.placeholder.com/300/3EC70B/FFFFFF?text=Guns+N+Roses',
                'api_id' => 'spotify_test_004',
                'api_provider' => 'spotify',
                'duration_ms' => 356000, // 5:56
                'external_url' => 'https://open.spotify.com/track/test004',
            ],
            [
                'title' => 'Imagine',
                'artist' => 'John Lennon',
                'album' => 'Imagine',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
                'image_url' => 'https://via.placeholder.com/300/8C00FF/FFFFFF?text=John+Lennon',
                'api_id' => 'spotify_test_005',
                'api_provider' => 'spotify',
                'duration_ms' => 183000, // 3:03
                'external_url' => 'https://open.spotify.com/track/test005',
            ],
            [
                'title' => 'Billie Jean',
                'artist' => 'Michael Jackson',
                'album' => 'Thriller',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
                'image_url' => 'https://via.placeholder.com/300/3EC70B/FFFFFF?text=Michael+Jackson',
                'api_id' => 'spotify_test_006',
                'api_provider' => 'spotify',
                'duration_ms' => 294000, // 4:54
                'external_url' => 'https://open.spotify.com/track/test006',
            ],
            [
                'title' => 'Smells Like Teen Spirit',
                'artist' => 'Nirvana',
                'album' => 'Nevermind',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
                'image_url' => 'https://via.placeholder.com/300/8C00FF/FFFFFF?text=Nirvana',
                'api_id' => 'spotify_test_007',
                'api_provider' => 'spotify',
                'duration_ms' => 301000, // 5:01
                'external_url' => 'https://open.spotify.com/track/test007',
            ],
            [
                'title' => 'Like a Rolling Stone',
                'artist' => 'Bob Dylan',
                'album' => 'Highway 61 Revisited',
                'preview_url' => 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
                'image_url' => 'https://via.placeholder.com/300/3EC70B/FFFFFF?text=Bob+Dylan',
                'api_id' => 'spotify_test_008',
                'api_provider' => 'spotify',
                'duration_ms' => 366000, // 6:06
                'external_url' => 'https://open.spotify.com/track/test008',
            ],
        ];

        foreach ($songs as $song) {
            Song::firstOrCreate(
                ['api_id' => $song['api_id']],
                $song
            );
        }
    }
}
