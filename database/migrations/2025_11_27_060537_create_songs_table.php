<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('songs', function (Blueprint $table) {
            $table->id();
            $table->string('title');
            $table->string('artist');
            $table->string('album')->nullable();
            $table->string('preview_url')->nullable(); // 30-second preview from API
            $table->string('image_url')->nullable(); // Album art/cover image
            $table->string('api_id')->unique()->nullable(); // Spotify/Apple Music/etc. ID
            $table->string('api_provider')->nullable(); // 'spotify', 'apple_music', etc.
            $table->integer('duration_ms')->nullable(); // Duration in milliseconds
            $table->string('external_url')->nullable(); // Link to full song on streaming platform
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('songs');
    }
};
