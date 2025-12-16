# 🎵 Spotify API Setup Guide

## 📋 Overview

Spotify API provides access to millions of songs, albums, and artists. This guide will help you set up the Spotify API integration for your Octave application.

## 🔑 Getting Spotify API Credentials

1. **Go to Spotify Developer Dashboard**
   - Visit: https://developer.spotify.com/dashboard
   - Log in with your Spotify account (or create one if needed)

2. **Create a New App**
   - Click "Create app"
   - Fill in the app details:
     - **App name**: Octave (or any name you prefer)
     - **App description**: Music discovery platform
     - **Redirect URI**: Not needed for Client Credentials flow (leave blank or use `http://localhost`)
     - **Website**: Your website URL (optional)
   - Check the terms and click "Save"

3. **Get Your Credentials**
   - After creating the app, you'll see:
     - **Client ID**: A long string of characters
     - **Client Secret**: Click "Show client secret" to reveal it
   - **Copy both values** - you'll need them for your `.env` file

## ⚙️ Configuration

1. **Add Credentials to `.env` File**
   
   Open your `.env` file in the project root and add:
   ```env
   SPOTIFY_CLIENT_ID=your_client_id_here
   SPOTIFY_CLIENT_SECRET=your_client_secret_here
   ```

   Replace `your_client_id_here` and `your_client_secret_here` with your actual credentials.

2. **Clear Config Cache** (if needed)
   
   After adding the credentials, clear Laravel's config cache:
   ```bash
   php artisan config:clear
   ```

## 🧪 Testing the Integration

1. **Start your Laravel server**: `php artisan serve`
2. **Log in to your dashboard**
3. **Go to the "Search Songs" section**
4. **Try searching for a song** (e.g., "Bohemian Rhapsody", "Blinding Lights")
5. **You should see real results from Spotify!**

## 📚 How It Works

### Client Credentials Flow

The integration uses Spotify's **Client Credentials Flow**, which:
- ✅ **No user authentication required** - Works automatically
- ✅ **Access to catalog data** - Search songs, get track details
- ❌ **No user-specific data** - Can't access user playlists, saved songs, etc.

### API Endpoints Used

#### Search Songs
```
GET https://api.spotify.com/v1/search
Query Parameters:
  - q: Search query
  - type: 'track'
  - limit: Number of results (max 50)
```

#### Get Track by ID
```
GET https://api.spotify.com/v1/tracks/{id}
```

### Access Token Management

- Tokens are automatically obtained using Client ID and Secret
- Tokens are cached for 55 minutes (they expire after 1 hour)
- New tokens are automatically fetched when needed

## 🎯 What You Get

Each song includes:
- **Title** - Song name
- **Artist** - Artist name(s)
- **Album** - Album name
- **Preview URL** - 30-second audio preview (if available)
- **Image URL** - Album cover art
- **External URL** - Link to full track on Spotify
- **Duration** - Track length in milliseconds

## ⚠️ Important Notes

### Preview URLs

- **Not all songs have preview URLs** - Some tracks may not have 30-second previews
- **Preview URLs are officially deprecated** by Spotify, but many still work
- If no preview is available, users will see a "Listen on Spotify" link instead

### Rate Limits

- Spotify API has rate limits, but they're generous for basic usage
- The service automatically handles token refresh
- If you hit rate limits, you'll see errors in the logs

### Quota Limits

- Free tier: Very generous for development
- If you need higher limits, consider upgrading your Spotify Developer account

## 🔧 Troubleshooting

### "Cannot search: No Spotify access token"

**Problem**: Credentials not configured or invalid.

**Solution**:
1. Check your `.env` file has `SPOTIFY_CLIENT_ID` and `SPOTIFY_CLIENT_SECRET`
2. Verify credentials are correct (no extra spaces)
3. Run `php artisan config:clear`
4. Check Laravel logs: `storage/logs/laravel.log`

### "401 Unauthorized"

**Problem**: Invalid credentials.

**Solution**:
1. Double-check your Client ID and Secret
2. Make sure you copied the full values (they're long!)
3. Regenerate credentials in Spotify Dashboard if needed

### No Search Results

**Problem**: API call succeeded but no results.

**Solution**:
1. Try different search terms
2. Check if the song exists on Spotify
3. Check Laravel logs for API response details

## 📖 Additional Resources

- **Spotify Web API Documentation**: https://developer.spotify.com/documentation/web-api
- **Spotify Developer Dashboard**: https://developer.spotify.com/dashboard
- **API Reference**: https://developer.spotify.com/documentation/web-api/reference

## 🎉 You're All Set!

Once configured, the Spotify integration will work automatically. Songs will be searched, cached in your database, and displayed with previews when available.

