# 🎵 Octave - Usage Guide

## 🚀 Getting Started

### 1. Start the Application

Make sure your Laravel server and Vite are running:

```bash
# Terminal 1: Start Laravel server
cd octave
php artisan serve

# Terminal 2: Start Vite (for frontend)
npm run dev
```

### 2. Access the Application

- **Home Page**: `http://localhost:8000`
- **Login**: Click "Login" button on the home page
- **Register**: Click "Register" button (or use the link in login modal)

**Default Test User** (if you ran the seeder):
- Email: `test@example.com`
- Password: `password` (or check your `.env`)

---

## 📱 Using the Dashboard

Once logged in, you'll see the **Dashboard** focused on discovering other users and their music:

### 🔍 **Main Section: User Search**

#### **Search for Users**
- **Search Bar**: Type a user's name to find registered users
- **Suggestions**: As you type, suggestions appear automatically
- **Click on a User**: Opens a modal showing:
  - User's favorite song with description/note
  - 3D Cover Flow Carousel of their liked songs
  - Spotify player (if available)
  - Heart button to like/favorite the user

### 📊 **Right Sidebar**

#### 1. **Popular Users**
- Shows recently registered users with favorite songs
- Click any user to view their profile

#### 2. **Recently Viewed Users**
- Automatically tracks users you've viewed
- Quick access to profiles you've recently checked out
- Stored locally in your browser

#### 3. **Community Stats**
- Total users with favorite songs
- Total songs in the database
- Total song likes across the platform

---

## 🎵 How to Use Features

### **Discovering Users**

1. Go to the **Dashboard**
2. Type a user's name in the search bar
3. Suggestions appear as you type
4. Click on any user to view their profile modal
5. In the modal, you can:
   - See their favorite song with description
   - Browse their liked songs in a 3D carousel
   - Like the user by clicking the heart icon next to their name
   - Listen to their favorite song via Spotify embed

### **Managing Your Music Profile**

Navigate to **Profile** (in the top navigation) to manage your personal music:

#### **Favorite Song Section**
1. Click **"Set Favorite Song"** or **"Change Song"**
2. Search for a song using the search interface
3. Click on a song to set it as your favorite
4. Add a note describing why it's your favorite (optional)
5. The note appears below your favorite song

#### **Liked Songs Section**
- **3D Cover Flow Carousel**: Browse your liked songs in an interactive 3D carousel
  - Use arrow buttons or drag to navigate
  - Click on a song card to view details
  - Song info (title, artist, album) appears below the carousel
- **Remove Songs**: Click the "Remove from Liked Songs" button below the song info
- **Add Songs**: Like songs from the search interface (heart icon)

### **Searching for Songs**

1. Go to **Profile** → **Favorite Song** section
2. Click **"Set Favorite Song"** or **"Change Song"**
3. Type a song title or artist name in the search bar
4. Results appear with:
   - Album artwork
   - Song title, artist, album
   - Heart icon to like/unlike
5. Click on a song to set as favorite
6. Click the heart icon to add/remove from liked songs

**Search Examples:**
- Search for any song, artist, or album name
- Results come from Deezer's catalog (millions of songs!)
- Most songs include 30-second previews

**Try searching for:**
- `Bohemian Rhapsody` → Queen
- `Blinding Lights` → The Weeknd
- `Shape of You` → Ed Sheeran
- `Billie Jean` → Michael Jackson
- Or any song you like!

### **Liking/Unliking Songs**

- **From Search**: Click the heart icon next to any song in search results
- **From Profile**: Songs are automatically added when you set a favorite
- **Remove**: Click "Remove from Liked Songs" button below the carousel song info
- **View**: All liked songs appear in the 3D Cover Flow Carousel on your Profile page

### **Liking Users**

- Click the heart icon next to a user's name in their profile modal
- The heart fills red when liked
- Click again to unlike
- This helps you keep track of users whose music you enjoy

---

## 🔧 Current Status

### ✅ **What Works Now**

#### **User Features**
- ✅ User registration and login
- ✅ User search with suggestions
- ✅ View user profiles in modal
- ✅ Like/unlike other users
- ✅ Recently viewed users tracking (local storage)
- ✅ Popular users display

#### **Music Features**
- ✅ Search millions of songs from Deezer
- ✅ Set favorite song with optional description/note
- ✅ Like/unlike songs
- ✅ View favorite song with audio preview
- ✅ 3D Cover Flow Carousel for liked songs
- ✅ Remove songs from liked list
- ✅ Real-time 30-second song previews
- ✅ Album artwork from Deezer
- ✅ Spotify embed integration

#### **UI/UX Features**
- ✅ Modern dark theme with purple glow effects
- ✅ Responsive design (mobile and desktop)
- ✅ Music-reactive background (pulsates with audio)
- ✅ Smooth animations and transitions
- ✅ Interactive 3D carousel with drag/swipe support

### ✅ **Deezer API Integration**

- ✅ Search millions of songs from Deezer
- ✅ Real-time 30-second song previews (most songs have previews!)
- ✅ Album artwork from Deezer
- ✅ Full song metadata
- ✅ No authentication required for basic searches

**Note**: The system uses Deezer API for searches. No setup required - it works out of the box!

---

## 🎨 Features Overview

### **Dashboard Layout**

```
┌─────────────────────────────────────────────────┐
│         Welcome to the Dashboard                │
│      Discover music through people              │
└─────────────────────────────────────────────────┘

┌──────────────────────────────┐  ┌──────────────┐
│                              │  │ Popular      │
│   User Search                │  │ Users        │
│   [Search Bar]               │  │              │
│   [Suggestions]              │  │ Recently     │
│                              │  │ Viewed       │
│   [User Results]            │  │              │
│                              │  │ Community    │
│                              │  │ Stats        │
└──────────────────────────────┘  └──────────────┘
```

### **Profile Page Layout**

```
┌─────────────────────────────────────────────────┐
│         My Music Profile                        │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  Favorite Song                                 │
│  [Song Display] [Audio Player] [Note Editor]   │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  Liked Songs                                    │
│  [3D Cover Flow Carousel]                       │
│  [Song Info] [Remove Button]                    │
└─────────────────────────────────────────────────┘
```

### **User Profile Modal**

```
┌─────────────────────────────────────────────────┐
│  [Avatar] User Name ❤️                          │
│                                                  │
│  Favorite Song                                  │
│  [Song Display] [Spotify Player] [Note]         │
│                                                  │
│  Liked Songs                                    │
│  [3D Cover Flow Carousel]                        │
│  [Song Info]                                     │
└─────────────────────────────────────────────────┘
```

---

## 🐛 Troubleshooting

### **No User Search Results?**

- Make sure you're searching for registered user names
- Check that users have set their favorite songs (only users with favorites appear)
- Try searching for partial names
- Verify you're logged in

### **Can't Set Favorite Song?**

- Make sure you're on the Profile page (not Dashboard)
- Check that you're authenticated (logged in)
- Try refreshing the page
- Check browser console for errors

### **3D Carousel Not Working?**

- Make sure you have liked songs in your profile
- Try refreshing the page
- Check browser console for errors
- Ensure JavaScript is enabled

### **Songs Not Appearing?**

- Clear browser cache
- Refresh the page
- Check that database migrations ran successfully
- Verify you're on the Profile page for managing your music

### **Heart Button Not Working?**

- Make sure you're clicking the heart next to the user's name (not song heart)
- Check that you're viewing another user's profile (not your own)
- Refresh the page and try again

---

## 📊 Database Status

To check your database status:

```bash
cd octave
php artisan tinker

# Then run:
App\Models\Song::count();  // Should show 8
App\Models\User::count();  // Should show your users
```

---

## 🎯 Next Steps

1. **Set up your profile** - Go to Profile and set your favorite song
2. **Discover users** - Use the Dashboard to search for and view other users' music
3. **Like songs** - Build your collection of liked songs in the 3D carousel
4. **Explore the community** - Check out popular users and community stats
5. **Like users** - Use the heart button to favorite users whose music you enjoy

---

## 💡 Tips

### **User Discovery**
- **User search is case-insensitive**: "john" and "John" both work
- **Partial matches work**: Type part of a name to see suggestions
- **Recently viewed**: Your recently viewed users are saved locally in your browser
- **Like users**: Use the heart button to keep track of users you enjoy

### **Music Management**
- **Song search is case-insensitive**: "queen" and "Queen" both work
- **Partial matches work**: "Bohem" will find "Bohemian Rhapsody"
- **Artist search works**: Search "Queen" to find all Queen songs
- **3D Carousel**: Use arrow buttons, drag, or keyboard to navigate
- **Remove songs**: Click "Remove from Liked Songs" below the carousel song info
- **Add note**: Edit your favorite song note to explain why it's special to you

### **Navigation**
- **Dashboard**: Discover other users and their music
- **Profile**: Manage your own favorite song and liked songs
- **Modal**: Click any user to view their full profile in a modal

---

**Enjoy using Octave! 🎵**

