# 🎵 OCTAVE - Project Reviewer & Flow

## 📋 Project Overview

**OCTAVE** is an experimental music-interaction website that transforms the way users connect with sound and identity. Users can share their favorite songs, discover others' musical tastes, and experience dynamic visual theming based on album art colors.

---

## 🏗️ Architecture Flow

```
┌─────────────────────────────────────────────────────────────┐
│                        USER INTERACTION                     │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    FRONTEND (React + Inertia)               │
│  • Pages (Dashboard, Profile, Welcome, Home)                │
│  • Components (Sections, Modals, Search, Carousels)         │
│  • Hooks (Color Extraction, Count Animation)                │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              INERTIA.JS (SPA Bridge)                        │
│  • Seamless page transitions                                │
│  • Shared props & flash messages                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                  BACKEND (Laravel)                          │
│  • Controllers (User, Song, Profile, Auth)                  │
│  • Services (Spotify API Integration)                       │
│  • Models (User, Song)                                      │
│  • Middleware (Inertia Requests)                            │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    DATABASE (MySQL)                         │
│  • users (favorite_song_id, favorite_song_note)             │
│  • songs (title, artist, album, image_url, preview_url)     │
│  • song_user (liked songs pivot)                            │
│  • user_likes (user-to-user likes pivot)                    │
└─────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────┐
│              EXTERNAL API (Spotify)                         │
│  • Song search                                              │
│  • Album art & metadata                                     │
│  • Preview URLs (30-second clips)                           │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎨 Frontend Structure

### **Pages** (`resources/js/Pages/`)
```
Pages/
├── Auth/
│   ├── Login.jsx
│   ├── Register.jsx
│   ├── ForgotPassword.jsx
│   ├── ResetPassword.jsx
│   ├── ConfirmPassword.jsx
│   └── VerifyEmail.jsx
├── Dashboard.jsx          # Main discovery page
├── Home.jsx                # Landing page
├── Welcome.jsx             # Welcome page
└── Profile/
    ├── Edit.jsx            # Profile settings
    ├── Music.jsx           # Music profile (favorite & liked songs)
    └── Partials/
        ├── DeleteUserForm.jsx
        ├── UpdatePasswordForm.jsx
        └── UpdateProfileInformationForm.jsx
```

### **Components** (`resources/js/Components/`)
```
Components/
├── Sections/               # Landing page sections
│   ├── HeroSection.jsx
│   ├── PurposeSection.jsx
│   ├── FeaturesSection.jsx
│   ├── FunctionsSection.jsx
│   ├── NameListSection.jsx
│   ├── CommunitySection.jsx
│   ├── MeetTheTeamSection.jsx
│   └── FooterSection.jsx
├── FavoriteSong.jsx       # Favorite song display with color extraction
├── CoverFlowCarousel.jsx  # 3D carousel for liked songs
├── UserProfileModal.jsx   # User profile viewer
├── UserSearch.jsx         # User search component
├── SongSearch.jsx         # Song search component
├── UnifiedSearch.jsx      # Combined search
├── TypingText.jsx         # Typing animation component
├── AudioBarsBackground.jsx
├── AuthModal.jsx
├── Modal.jsx
└── [UI Components]        # Buttons, Inputs, Dropdowns, etc.
```

### **Hooks** (`resources/js/Hooks/`)
```
Hooks/
├── useAlbumArtColors.js   # Extracts dominant colors from album art
└── useCountAnimation.js   # Animated number counting
```

### **Layouts** (`resources/js/Layouts/`)
```
Layouts/
├── AuthenticatedLayout.jsx  # Layout for logged-in users
└── GuestLayout.jsx          # Layout for guests
```

---

## ⚙️ Backend Structure

### **Controllers** (`app/Http/Controllers/`)
```
Controllers/
├── Auth/
│   ├── AuthenticatedSessionController.php
│   ├── RegisteredUserController.php
│   ├── PasswordResetLinkController.php
│   ├── NewPasswordController.php
│   ├── VerifyEmailController.php
│   └── [Other Auth Controllers]
├── UserController.php      # User profiles, likes, stats
├── SongController.php      # Song search, favorite, liked songs
└── ProfileController.php   # Profile management
```

### **Models** (`app/Models/`)
```
Models/
├── User.php                # User model with relationships
│   ├── favoriteSong()      # BelongsTo Song
│   ├── likedSongs()        # BelongsToMany Song
│   ├── likedUsers()        # BelongsToMany User (likes)
│   └── likedByUsers()      # BelongsToMany User (liked by)
└── Song.php                # Song model
    ├── likedByUsers()      # BelongsToMany User
    └── favoritedByUsers()  # HasMany User
```

### **Services** (`app/Services/`)
```
Services/
└── SpotifyService.php     # Spotify API integration
    ├── searchSongs()      # Search songs via Spotify
    ├── getOrCreateSong()  # Create song in database
    └── formatSpotifyTrack() # Format API response
```

### **Middleware** (`app/Http/Middleware/`)
```
Middleware/
└── HandleInertiaRequests.php  # Shares data with Inertia frontend
```

### **Routes** (`routes/`)
```
routes/
├── web.php                # Main application routes
├── auth.php               # Authentication routes
└── console.php            # Artisan commands
```

### **Database Migrations** (`database/migrations/`)
```
migrations/
├── create_users_table.php
├── create_songs_table.php
├── add_favorite_song_id_to_users_table.php
├── add_favorite_song_note_to_users_table.php
├── create_song_user_table.php          # Liked songs pivot
└── create_user_likes_table.php         # User-to-user likes pivot
```

---

## 🚀 Key Features

### **1. Music Profile Management**
- Set favorite song with personal note
- Like songs from other users
- 3D carousel display for liked songs

### **2. Dynamic Color Extraction**
- Extracts dominant colors from album art
- Applies colors to UI (backgrounds, borders, glows)
- Smooth color transitions when browsing songs

### **3. User Discovery**
- Search users by name
- View user profiles with favorite songs
- Like/unlike users
- Community stats (Active Users, Songs Shared, Total Likes)

### **4. Spotify Integration**
- Search songs via Spotify API
- Get album art and metadata
- 30-second preview playback
- Spotify embed fallback

### **5. Animations & Effects**
- Typing text animations
- Counting animations for stats
- Slide-in animations for cards
- Pulsating background effects
- Smooth color transitions

---

## 🛠️ Technology Stack

### **Frontend**
- **React 18** - UI library
- **Inertia.js** - SPA framework (no API needed)
- **Tailwind CSS** - Styling
- **Headless UI** - Component library
- **Vite** - Build tool
- **Axios** - HTTP client
- **react-spotify-embed** - Spotify embeds

### **Backend**
- **Laravel 12** - PHP framework
- **Laravel Sanctum** - Authentication
- **Laravel Breeze** - Auth scaffolding
- **Ziggy** - Route helper for JS
- **SQLite** - Database

### **External APIs**
- **Spotify Web API** - Music search & metadata

### **Development Tools**
- **PHPUnit** - Testing
- **Laravel Pint** - Code formatting
- **Laravel Pail** - Log viewer

---

## 📊 Data Flow Examples

### **Setting Favorite Song**
```
User selects song → SongController@setFavorite → 
Updates user.favorite_song_id → 
Inertia redirects to Profile/Music → 
Frontend extracts colors from album art → 
Applies colors to UI
```

### **Liking a User**
```
User clicks like → UserController@like → 
Creates entry in user_likes table → 
Updates stats → 
Frontend refreshes stats with animation
```

### **Searching Songs**
```
User types query → SongController@search → 
SpotifyService searches Spotify API → 
Creates/retrieves songs from database → 
Returns JSON to frontend → 
Displays results
```

---

## 🎯 Presentation Flow

1. **Introduction** - What is OCTAVE?
2. **Landing Page Demo** - Show sections (Hero, Purpose, Features, etc.)
3. **User Registration/Login** - Authentication flow
4. **Dashboard** - Discover users, stats, search
5. **Profile Setup** - Set favorite song, like songs
6. **Color Extraction** - Show dynamic theming
7. **User Discovery** - Search, view profiles, like users
8. **Technical Overview** - Architecture & tech stack
9. **Q&A**

---

## 📁 Quick File Reference

### **Frontend Entry Points**
- `resources/js/app.jsx` - Main React app
- `resources/js/bootstrap.js` - Route helpers
- `resources/views/app.blade.php` - Inertia root

### **Backend Entry Points**
- `routes/web.php` - Main routes
- `app/Http/Controllers/` - All controllers
- `app/Models/` - Eloquent models

### **Configuration**
- `config/services.php` - Spotify API config
- `tailwind.config.js` - Tailwind settings
- `vite.config.js` - Vite build config

---

## ✨ Unique Selling Points

1. **Dynamic Color Theming** - UI adapts to album art colors
2. **Seamless SPA Experience** - No page reloads (Inertia.js)
3. **3D Carousel** - Interactive liked songs display
4. **Real-time Stats** - Auto-updating community statistics
5. **Smooth Animations** - Professional, polished UI
6. **Music-First Design** - Every interaction centers around music

---

*Generated for OCTAVE Project Presentation*

