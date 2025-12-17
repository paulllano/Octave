<?php

namespace App\Http\Middleware;

use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        
        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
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
                ] : null,
            ],
        ];
    }
}
