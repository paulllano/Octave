<?php

namespace App\Services;

use App\Models\Song;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;

class SpotifyService
{
    protected $clientId;
    protected $clientSecret;
    protected $tokenUrl = 'https://accounts.spotify.com/api/token';
    protected $apiUrl = 'https://api.spotify.com/v1';

    public function __construct()
    {
        $this->clientId = config('services.spotify.client_id');
        $this->clientSecret = config('services.spotify.client_secret');
    }

    /**
     * Get access token using Client Credentials Flow
     * 
     * @return string|null Access token or null if failed
     */
    protected function getAccessToken(): ?string
    {
        // Check cache first (tokens are valid for 1 hour)
        $cachedToken = Cache::get('spotify_access_token');
        if ($cachedToken) {
            return $cachedToken;
        }

        if (empty($this->clientId) || empty($this->clientSecret)) {
            Log::error('Spotify credentials not configured');
            return null;
        }

        try {
            $response = Http::asForm()->post($this->tokenUrl, [
                'grant_type' => 'client_credentials',
                'client_id' => $this->clientId,
                'client_secret' => $this->clientSecret,
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $token = $data['access_token'] ?? null;
                
                if ($token) {
                    // Cache token for 55 minutes (tokens expire in 1 hour)
                    Cache::put('spotify_access_token', $token, now()->addMinutes(55));
                    Log::info('Spotify access token obtained');
                    return $token;
                }
            } else {
                Log::error('Spotify token request failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
            }
        } catch (\Exception $e) {
            Log::error('Spotify API Error: ' . $e->getMessage());
        }

        return null;
    }

    /**
     * Search for songs using Spotify API
     * 
     * @param string $query Search query
     * @param int $limit Number of results to return
     * @return array Array of song data
     */
    public function searchSongs(string $query, int $limit = 20): array
    {
        $token = $this->getAccessToken();
        if (!$token) {
            Log::error('Cannot search: No Spotify access token');
            return [];
        }

        try {
            $url = $this->apiUrl . '/search';
            $params = [
                'q' => $query,
                'type' => 'track',
                'limit' => min($limit, 50), // Spotify max is 50
            ];

            Log::info('Spotify API Request', [
                'url' => $url,
                'params' => $params,
            ]);

            $response = Http::withToken($token)
                ->timeout(10)
                ->get($url, $params);

            Log::info('Spotify API Response', [
                'status' => $response->status(),
                'successful' => $response->successful(),
            ]);

            if ($response->successful()) {
                $data = $response->json();
                $tracks = $data['tracks']['items'] ?? [];
                
                Log::info('Spotify search results', [
                    'tracks_count' => count($tracks),
                ]);
                
                return array_map(function ($track) {
                    return $this->formatSpotifyTrack($track);
                }, $tracks);
            } else {
                Log::error('Spotify search failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return [];
            }
            
        } catch (\Exception $e) {
            Log::error('Spotify API Error: ' . $e->getMessage(), [
                'exception' => get_class($e),
                'trace' => $e->getTraceAsString(),
            ]);
            return [];
        }
    }

    /**
     * Get song details by Spotify ID
     * 
     * @param string $spotifyId Spotify track ID
     * @return array|null Song data or null if not found
     */
    public function getSongById(string $spotifyId): ?array
    {
        $token = $this->getAccessToken();
        if (!$token) {
            Log::error('Cannot get song: No Spotify access token');
            return null;
        }

        try {
            $response = Http::withToken($token)
                ->timeout(10)
                ->get("{$this->apiUrl}/tracks/{$spotifyId}");

            if ($response->successful()) {
                $track = $response->json();
                return $this->formatSpotifyTrack($track);
            } else {
                Log::error('Spotify get track failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);
                return null;
            }
            
        } catch (\Exception $e) {
            Log::error('Spotify API Error: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Get or create song in database from Spotify data
     * 
     * @param array $spotifyData Formatted song data from formatSpotifyTrack
     * @return Song|null
     */
    public function getOrCreateSong(array $spotifyData): ?Song
    {
        if (empty($spotifyData['api_id'])) {
            Log::warning('Cannot create song: Missing api_id');
            return null;
        }

        try {
            // Use firstOrCreate to avoid duplicates
            $song = Song::firstOrCreate(
                [
                    'api_id' => $spotifyData['api_id'],
                    'api_provider' => 'spotify',
                ],
                $spotifyData
            );

            return $song;
        } catch (\Exception $e) {
            Log::error('Error creating song: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Format Spotify track data to our Song model format
     * 
     * @param array $spotifyTrack Raw Spotify track data
     * @return array Formatted song data
     */
    private function formatSpotifyTrack(array $spotifyTrack): array
    {
        // Get artist name (Spotify can have multiple artists)
        $artists = $spotifyTrack['artists'] ?? [];
        $artist = !empty($artists) ? $artists[0]['name'] : 'Unknown Artist';
        if (count($artists) > 1) {
            // Join multiple artists with comma
            $artist = implode(', ', array_column($artists, 'name'));
        }

        // Get album image - prefer medium, fallback to large, then small
        $images = $spotifyTrack['album']['images'] ?? [];
        $imageUrl = null;
        if (!empty($images)) {
            // Find medium (300x300) or closest
            foreach ($images as $image) {
                if (isset($image['height']) && $image['height'] >= 300 && $image['height'] <= 400) {
                    $imageUrl = $image['url'];
                    break;
                }
            }
            // Fallback to largest if no medium found
            if (!$imageUrl && !empty($images)) {
                $imageUrl = $images[0]['url'];
            }
        }

        // Get album name
        $album = $spotifyTrack['album']['name'] ?? null;

        // Get preview URL (30-second preview) - may be null
        $previewUrl = $spotifyTrack['preview_url'] ?? null;

        // Get external URL (Spotify link)
        $externalUrl = $spotifyTrack['external_urls']['spotify'] ?? null;

        // Get duration in milliseconds
        $durationMs = $spotifyTrack['duration_ms'] ?? null;

        // Get Spotify ID
        $apiId = $spotifyTrack['id'] ?? '';

        if (empty($apiId)) {
            Log::warning('Spotify track missing ID', ['track' => $spotifyTrack]);
        }

        return [
            'title' => $spotifyTrack['name'] ?? '',
            'artist' => $artist,
            'album' => $album,
            'preview_url' => $previewUrl,
            'image_url' => $imageUrl,
            'api_id' => (string)$apiId,
            'api_provider' => 'spotify',
            'duration_ms' => $durationMs,
            'external_url' => $externalUrl,
        ];
    }
}

