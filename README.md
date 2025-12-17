# 🎵 OCTAVE - Music Interaction Experience

<p align="center">
  <img src="public/images/octave_logo.png" alt="OCTAVE Logo" width="200">
</p>

<p align="center">
  A modern music discovery platform that connects users through their favorite songs and creates personalized visual experiences through dynamic theming.
</p>

---

## 📋 About OCTAVE

**OCTAVE** is an experimental music-interaction website that transforms the way users connect with sound and identity. Users can share their favorite songs, discover others' musical tastes, and experience dynamic visual theming based on album art colors.

### Key Features

- 🎨 **Dynamic Theming System** - Extracts colors from album art and applies them throughout the UI
- 🎠 **3D Carousel** - Interactive cover flow carousel for browsing liked songs
- 👥 **User Discovery** - Search and connect with other users based on musical preferences
- 📊 **Real-time Statistics** - Live community stats with smooth animations
- 🎵 **Spotify Integration** - Search millions of songs via Spotify API
- 💜 **Like System** - Like songs and users to build your music profile
- 📱 **Responsive Design** - Beautiful UI that works on all devices

---

## 🛠️ Technology Stack

### Frontend
- **React 18** - Modern UI library
- **Inertia.js** - SPA framework (no REST API needed!)
- **Tailwind CSS** - Utility-first CSS framework
- **Vite** - Fast build tool and dev server
- **Axios** - HTTP client

### Backend
- **Laravel 12** - PHP framework
- **Laravel Sanctum** - Authentication
- **Laravel Breeze** - Auth scaffolding
- **SQLite** - Database (default)

### External APIs
- **Spotify Web API** - Music search & metadata

---

## 🚀 Installation

### Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18+ and npm
- SQLite (or MySQL/PostgreSQL)

### Quick Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd octave
   ```

2. **Install PHP dependencies**
   ```bash
   composer install
   ```

3. **Install Node dependencies**
   ```bash
   npm install
   ```

4. **Environment Setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

5. **Configure Database**
   
   Edit `.env` file:
   ```env
   DB_CONNECTION=sqlite
   DB_DATABASE=/absolute/path/to/database/database.sqlite
   ```
   
   Or create SQLite database:
   ```bash
   touch database/database.sqlite
   ```

6. **Run Migrations**
   ```bash
   php artisan migrate
   ```

7. **Setup Spotify API** (Optional but recommended)
   
   See [SPOTIFY_SETUP.md](./SPOTIFY_SETUP.md) for detailed instructions.
   
   Add to `.env`:
   ```env
   SPOTIFY_CLIENT_ID=your_client_id
   SPOTIFY_CLIENT_SECRET=your_client_secret
   ```

8. **Build Assets**
   ```bash
   npm run build
   ```

---

## 🏃 Running the Application

### Development Mode

**Option 1: Separate Terminals**
```bash
# Terminal 1: Laravel server
php artisan serve

# Terminal 2: Vite dev server
npm run dev
```

**Option 2: Concurrent (Recommended)**
```bash
composer run dev
```

This runs both Laravel server and Vite dev server concurrently.

### Access the Application

- **Home Page**: http://localhost:8000
- **Dashboard**: http://localhost:8000/dashboard (after login)

---

## 📚 Documentation

- **[USAGE_GUIDE.md](./USAGE_GUIDE.md)** - How to use the application
- **[SPOTIFY_SETUP.md](./SPOTIFY_SETUP.md)** - Spotify API setup guide
- **[FRONTEND_DEFENSE_NOTES.md](./FRONTEND_DEFENSE_NOTES.md)** - Frontend technical documentation
- **[FRONTEND_QUICK_REFERENCE.md](./FRONTEND_QUICK_REFERENCE.md)** - Quick frontend reference
- **[POSTMAN_TEST_COLLECTION.md](./POSTMAN_TEST_COLLECTION.md)** - API testing guide
- **[PROJECT_REVIEWER.md](./PROJECT_REVIEWER.md)** - Project overview and flow

---

## 🎯 Key Features Explained

### Dynamic Theming System
The app extracts dominant colors from album art images using canvas processing and K-means clustering. These colors are then applied to backgrounds, borders, and glow effects throughout the UI, creating a personalized visual experience.

### 3D Carousel
An interactive cover flow carousel built with CSS 3D transforms. Users can drag or swipe through their liked songs, with dynamic glow effects based on the active song's album art colors.

### User Discovery
Search for users by name, view their profiles, see their favorite songs, and discover new music through the community. Like users to build your network.

### Real-time Statistics
Community statistics update automatically every 30 seconds and immediately after interactions, with smooth counting animations.

---

## 🧪 Testing

Run the test suite:
```bash
php artisan test
```

Or use the composer script:
```bash
composer run test
```

---

## 📁 Project Structure

```
octave/
├── app/
│   ├── Http/Controllers/    # API controllers
│   ├── Models/              # Eloquent models
│   └── Services/            # SpotifyService
├── database/
│   ├── migrations/          # Database migrations
│   └── seeders/             # Database seeders
├── resources/
│   ├── js/
│   │   ├── Components/       # React components
│   │   ├── Pages/           # Page components
│   │   ├── Layouts/         # Layout components
│   │   └── Hooks/           # Custom React hooks
│   └── views/               # Blade templates
├── routes/
│   └── web.php              # Web routes
└── public/                  # Public assets
```

---

## 🔧 Configuration

### Environment Variables

Key environment variables in `.env`:

```env
APP_NAME=OCTAVE
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost:8000

# Database
DB_CONNECTION=sqlite
DB_DATABASE=/path/to/database/database.sqlite

# Spotify API (optional)
SPOTIFY_CLIENT_ID=your_client_id
SPOTIFY_CLIENT_SECRET=your_client_secret
```

---

## 👥 Team

- **Kent Andrew Quizada** - Backend Developer
- **Paul Matthew Llano** - Frontend Developer
- **Cedric Michael Uy** - Team Lead
- **Sean Charnel Morales** - Quality Assurance Engineer
- **Jurls Earl Miguel Velasco** - API Specialist

---

## 📝 License

This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

---

## 🙏 Acknowledgments

- **Laravel** - The PHP framework
- **React** - The UI library
- **Inertia.js** - SPA framework
- **Spotify** - Music API
- **Tailwind CSS** - CSS framework

---

## 📞 Support

For questions or issues, please refer to the documentation files or create an issue in the repository.

---

**Built with ❤️ by the OCTAVE Team**
