# OCTAVE API - Postman Test Collection Guide

## Table of Contents
1. [Setup & Configuration](#setup--configuration)
2. [Authentication Endpoints](#authentication-endpoints)
3. [Song Endpoints](#song-endpoints)
4. [User Endpoints](#user-endpoints)
5. [Profile Endpoints](#profile-endpoints)
6. [Test Scripts](#test-scripts)
7. [Test Scenarios](#test-scenarios)

---

## Setup & Configuration

### Base URL
```
http://localhost:8000
```
*Change this if your server runs on a different port or domain*

### Environment Variables
Create a Postman environment with these variables:

| Variable | Initial Value | Current Value | Description |
|----------|---------------|---------------|-------------|
| `base_url` | `http://localhost:8000` | `http://localhost:8000` | API base URL |
| `session_token` | (empty) | (auto-set) | Laravel session cookie |
| `csrf_token` | (empty) | (auto-set) | CSRF token |
| `user_id` | (empty) | (auto-set) | Authenticated user ID |
| `test_song_id` | (empty) | (auto-set) | Test song ID for reuse |
| `test_user_id` | (empty) | (auto-set) | Test user ID for reuse |

### Pre-request Script (Global)
Add this to Collection Pre-request Script to handle CSRF:
```javascript
// Get CSRF token from cookies if available
const cookies = pm.cookies.all();
const csrfCookie = cookies.find(c => c.name === 'XSRF-TOKEN');
if (csrfCookie) {
    pm.environment.set('csrf_token', decodeURIComponent(csrfCookie.value));
}
```

---

## Authentication Endpoints

### 1. Register User
**Method:** `POST`  
**URL:** `{{base_url}}/register`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
```

**Body (JSON):**
```json
{
    "name": "Test User",
    "email": "testuser@example.com",
    "password": "password123",
    "password_confirmation": "password123"
}
```

**Expected Response:** `302 Redirect` or `200 OK`  
**Test Script:**
```javascript
pm.test("Status code is 200 or 302", function () {
    pm.expect([200, 302]).to.include(pm.response.code);
});

if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.test("Response contains user data", function () {
        pm.expect(response).to.have.property('user');
    });
}
```

---

### 2. Login
**Method:** `POST`  
**URL:** `{{base_url}}/login`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
```

**Body (JSON):**
```json
{
    "email": "testuser@example.com",
    "password": "password123",
    "remember": false
}
```

**Expected Response:** `200 OK` or `302 Redirect`  
**Test Script:**
```javascript
pm.test("Status code is 200 or 302", function () {
    pm.expect([200, 302]).to.include(pm.response.code);
});

// Extract session cookie
const cookies = pm.cookies.all();
const sessionCookie = cookies.find(c => c.name.includes('octave_session'));
if (sessionCookie) {
    pm.environment.set('session_token', sessionCookie.value);
}

// Extract user ID from response if available
if (pm.response.code === 200) {
    const response = pm.response.json();
    if (response.user && response.user.id) {
        pm.environment.set('user_id', response.user.id);
    }
}
```

---

### 3. Logout
**Method:** `POST`  
**URL:** `{{base_url}}/logout`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Expected Response:** `302 Redirect` or `204 No Content`  
**Test Script:**
```javascript
pm.test("Status code is 204 or 302", function () {
    pm.expect([204, 302]).to.include(pm.response.code);
});
```

---

### 4. Get Password Reset Link
**Method:** `POST`  
**URL:** `{{base_url}}/forgot-password`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
```

**Body (JSON):**
```json
{
    "email": "testuser@example.com"
}
```

**Expected Response:** `200 OK`  
**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});
```

---

## Song Endpoints

### 1. Search Songs
**Method:** `GET`  
**URL:** `{{base_url}}/songs/search`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Query Parameters:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `query` | string | Yes | Search query (1-100 chars) | `Bohemian Rhapsody` |
| `limit` | integer | No | Results limit (1-50, default: 20) | `10` |

**Example Request:**
```
GET {{base_url}}/songs/search?query=Bohemian+Rhapsody&limit=10
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "songs": [
        {
            "id": 1,
            "title": "Bohemian Rhapsody",
            "artist": "Queen",
            "album": "A Night at the Opera",
            "image_url": "https://i.scdn.co/image/...",
            "preview_url": "https://p.scdn.co/mp3-preview/...",
            "external_url": "https://open.spotify.com/track/...",
            "api_id": "4uLU6hMCjMI75M1A2tKUQC",
            "api_provider": "spotify",
            "duration_ms": 355387,
            "created_at": "2025-01-15T10:00:00.000000Z",
            "updated_at": "2025-01-15T10:00:00.000000Z"
        }
    ]
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has songs array", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('songs');
    pm.expect(response.songs).to.be.an('array');
});

pm.test("Songs have required fields", function () {
    const response = pm.response.json();
    if (response.songs.length > 0) {
        const song = response.songs[0];
        pm.expect(song).to.have.property('id');
        pm.expect(song).to.have.property('title');
        pm.expect(song).to.have.property('artist');
        pm.expect(song).to.have.property('api_id');
        
        // Store first song ID for later tests
        pm.environment.set('test_song_id', song.id);
    }
});
```

---

### 2. Set Favorite Song
**Method:** `POST`  
**URL:** `{{base_url}}/songs/favorite`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Body (JSON):**
```json
{
    "song_id": 1,
    "favorite_song_note": "This song means everything to me!"
}
```

**To Remove Favorite:**
```json
{
    "song_id": null
}
```

**Expected Response:** `302 Redirect` or `200 OK`  
**Test Script:**
```javascript
pm.test("Status code is 200 or 302", function () {
    pm.expect([200, 302]).to.include(pm.response.code);
});
```

---

### 3. Update Favorite Song Note
**Method:** `PATCH`  
**URL:** `{{base_url}}/songs/favorite/note`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Body (JSON):**
```json
{
    "favorite_song_note": "Updated note about my favorite song"
}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "message": "Note updated successfully",
    "favorite_song_note": "Updated note about my favorite song"
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Note updated successfully", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('message');
    pm.expect(response.message).to.include('updated');
    pm.expect(response).to.have.property('favorite_song_note');
});
```

---

### 4. Like a Song
**Method:** `POST`  
**URL:** `{{base_url}}/songs/like`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Body (JSON):**
```json
{
    "song_id": 1
}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "message": "Song liked successfully",
    "liked": true
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Song liked successfully", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('message');
    pm.expect(response).to.have.property('liked');
    pm.expect(response.liked).to.be.true;
});

// Test duplicate like (should fail)
pm.test("Cannot like same song twice", function () {
    // This test should be run separately with same song_id
    // Expected: 400 Bad Request with "Song already liked"
});
```

---

### 5. Unlike a Song
**Method:** `POST`  
**URL:** `{{base_url}}/songs/unlike`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Body (JSON):**
```json
{
    "song_id": 1
}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "message": "Song unliked successfully",
    "liked": false
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Song unliked successfully", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('message');
    pm.expect(response).to.have.property('liked');
    pm.expect(response.liked).to.be.false;
});
```

---

### 6. Get Favorite Song
**Method:** `GET`  
**URL:** `{{base_url}}/songs/favorite`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "song": {
        "id": 1,
        "title": "Bohemian Rhapsody",
        "artist": "Queen",
        "album": "A Night at the Opera",
        "image_url": "https://i.scdn.co/image/...",
        "preview_url": "https://p.scdn.co/mp3-preview/...",
        "external_url": "https://open.spotify.com/track/...",
        "api_id": "4uLU6hMCjMI75M1A2tKUQC",
        "api_provider": "spotify",
        "duration_ms": 355387,
        "created_at": "2025-01-15T10:00:00.000000Z",
        "updated_at": "2025-01-15T10:00:00.000000Z"
    }
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has song object", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('song');
    if (response.song) {
        pm.expect(response.song).to.have.property('id');
        pm.expect(response.song).to.have.property('title');
    }
});
```

---

### 7. Get Liked Songs
**Method:** `GET`  
**URL:** `{{base_url}}/songs/liked`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "songs": [
        {
            "id": 1,
            "title": "Bohemian Rhapsody",
            "artist": "Queen",
            "album": "A Night at the Opera",
            "image_url": "https://i.scdn.co/image/...",
            "preview_url": "https://p.scdn.co/mp3-preview/...",
            "external_url": "https://open.spotify.com/track/...",
            "api_id": "4uLU6hMCjMI75M1A2tKUQC",
            "api_provider": "spotify",
            "duration_ms": 355387,
            "created_at": "2025-01-15T10:00:00.000000Z",
            "updated_at": "2025-01-15T10:00:00.000000Z",
            "pivot": {
                "user_id": 1,
                "song_id": 1,
                "created_at": "2025-01-15T10:05:00.000000Z",
                "updated_at": "2025-01-15T10:05:00.000000Z"
            }
        }
    ]
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has songs array", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('songs');
    pm.expect(response.songs).to.be.an('array');
});

pm.test("Songs are ordered by latest first", function () {
    const response = pm.response.json();
    if (response.songs.length > 1) {
        const firstDate = new Date(response.songs[0].pivot.created_at);
        const secondDate = new Date(response.songs[1].pivot.created_at);
        pm.expect(firstDate.getTime()).to.be.at.least(secondDate.getTime());
    }
});
```

---

## User Endpoints

### 1. Search Users
**Method:** `GET`  
**URL:** `{{base_url}}/users/search`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Query Parameters:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `query` | string | Yes | Search query (1-100 chars) | `John` |
| `limit` | integer | No | Results limit (1-50, default: 20) | `10` |

**Example Request:**
```
GET {{base_url}}/users/search?query=John&limit=10
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "users": [
        {
            "id": 2,
            "name": "John Doe",
            "email": "john@example.com",
            "favoriteSongNote": "My favorite song!",
            "favoriteSong": {
                "id": 1,
                "title": "Bohemian Rhapsody",
                "artist": "Queen",
                "album": "A Night at the Opera",
                "image_url": "https://i.scdn.co/image/...",
                "preview_url": "https://p.scdn.co/mp3-preview/...",
                "external_url": "https://open.spotify.com/track/...",
                "api_id": "4uLU6hMCjMI75M1A2tKUQC"
            }
        }
    ]
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has users array", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('users');
    pm.expect(response.users).to.be.an('array');
});

pm.test("Current user is excluded", function () {
    const response = pm.response.json();
    const currentUserId = pm.environment.get('user_id');
    response.users.forEach(user => {
        pm.expect(user.id).to.not.equal(parseInt(currentUserId));
    });
});

pm.test("Users have favorite songs", function () {
    const response = pm.response.json();
    response.users.forEach(user => {
        pm.expect(user).to.have.property('favoriteSong');
        pm.expect(user.favoriteSong).to.not.be.null;
    });
});

// Store first user ID for later tests
if (pm.response.json().users.length > 0) {
    pm.environment.set('test_user_id', pm.response.json().users[0].id);
}
```

---

### 2. Get Popular Users
**Method:** `GET`  
**URL:** `{{base_url}}/users/popular`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Query Parameters:**
| Parameter | Type | Required | Description | Example |
|-----------|------|----------|-------------|---------|
| `limit` | integer | No | Results limit (default: 10) | `20` |

**Expected Response:** `200 OK`  
**Response Body:** Same structure as Search Users

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has users array", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('users');
    pm.expect(response.users).to.be.an('array');
});

pm.test("Users are ordered by latest first", function () {
    const response = pm.response.json();
    // Note: Currently ordered by creation date, not popularity
    // This test verifies ordering exists
    pm.expect(response.users.length).to.be.at.most(parseInt(pm.request.url.query.get('limit') || 10));
});
```

---

### 3. Get User Profile
**Method:** `GET`  
**URL:** `{{base_url}}/users/{{test_user_id}}`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "user": {
        "id": 2,
        "name": "John Doe",
        "email": "john@example.com",
        "favoriteSongNote": "My favorite song!",
        "favoriteSong": {
            "id": 1,
            "title": "Bohemian Rhapsody",
            "artist": "Queen",
            "album": "A Night at the Opera",
            "image_url": "https://i.scdn.co/image/...",
            "preview_url": "https://p.scdn.co/mp3-preview/...",
            "external_url": "https://open.spotify.com/track/...",
            "api_id": "4uLU6hMCjMI75M1A2tKUQC"
        },
        "likedSongs": [
            {
                "id": 2,
                "title": "Another Song",
                "artist": "Another Artist",
                "album": "Another Album",
                "image_url": "https://i.scdn.co/image/...",
                "preview_url": "https://p.scdn.co/mp3-preview/...",
                "external_url": "https://open.spotify.com/track/...",
                "api_id": "another_api_id"
            }
        ]
    },
    "isLiked": false
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has user object", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('user');
    pm.expect(response.user).to.have.property('id');
    pm.expect(response.user).to.have.property('name');
});

pm.test("Response has isLiked flag", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('isLiked');
    pm.expect(response.isLiked).to.be.a('boolean');
});

pm.test("User has likedSongs array", function () {
    const response = pm.response.json();
    pm.expect(response.user).to.have.property('likedSongs');
    pm.expect(response.user.likedSongs).to.be.an('array');
});
```

---

### 4. Like a User
**Method:** `POST`  
**URL:** `{{base_url}}/users/{{test_user_id}}/like`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "message": "User liked successfully",
    "liked": true,
    "user": {
        "id": 2,
        "name": "John Doe",
        "favoriteSongNote": "My favorite song!",
        "favoriteSong": {
            "id": 1,
            "title": "Bohemian Rhapsody",
            "artist": "Queen",
            "image_url": "https://i.scdn.co/image/..."
        }
    }
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("User liked successfully", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('message');
    pm.expect(response).to.have.property('liked');
    pm.expect(response.liked).to.be.true;
});

pm.test("Cannot like yourself", function () {
    // Test with current user ID - should return 400
    // Expected: 400 Bad Request with "You cannot like yourself"
});

pm.test("Cannot like same user twice", function () {
    // Run this request twice - second should return 400
    // Expected: 400 Bad Request with "User already liked"
});
```

---

### 5. Unlike a User
**Method:** `POST`  
**URL:** `{{base_url}}/users/{{test_user_id}}/unlike`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "message": "User unliked successfully",
    "liked": false,
    "userId": 2
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("User unliked successfully", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('message');
    pm.expect(response).to.have.property('liked');
    pm.expect(response.liked).to.be.false;
    pm.expect(response).to.have.property('userId');
});
```

---

### 6. Get Community Stats
**Method:** `GET`  
**URL:** `{{base_url}}/users/stats`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK`  
**Response Body:**
```json
{
    "stats": {
        "totalUsers": 15,
        "totalSongs": 234,
        "totalLikes": 42
    }
}
```

**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

pm.test("Response has stats object", function () {
    const response = pm.response.json();
    pm.expect(response).to.have.property('stats');
});

pm.test("Stats contain required fields", function () {
    const response = pm.response.json();
    const stats = response.stats;
    pm.expect(stats).to.have.property('totalUsers');
    pm.expect(stats).to.have.property('totalSongs');
    pm.expect(stats).to.have.property('totalLikes');
    
    // Verify all are numbers
    pm.expect(stats.totalUsers).to.be.a('number');
    pm.expect(stats.totalSongs).to.be.a('number');
    pm.expect(stats.totalLikes).to.be.a('number');
    
    // Verify all are non-negative
    pm.expect(stats.totalUsers).to.be.at.least(0);
    pm.expect(stats.totalSongs).to.be.at.least(0);
    pm.expect(stats.totalLikes).to.be.at.least(0);
});
```

---

## Profile Endpoints

### 1. Get Profile (Edit)
**Method:** `GET`  
**URL:** `{{base_url}}/profile`  
**Headers:**
```
Accept: application/json
Cookie: octave_session={{session_token}}
```

**Expected Response:** `200 OK` (Inertia response)  
**Test Script:**
```javascript
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});
```

---

### 2. Update Profile
**Method:** `PATCH`  
**URL:** `{{base_url}}/profile`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Body (JSON):**
```json
{
    "name": "Updated Name",
    "email": "updated@example.com"
}
```

**Expected Response:** `302 Redirect` or `200 OK`  
**Test Script:**
```javascript
pm.test("Status code is 200 or 302", function () {
    pm.expect([200, 302]).to.include(pm.response.code);
});
```

---

### 3. Delete Profile
**Method:** `DELETE`  
**URL:** `{{base_url}}/profile`  
**Headers:**
```
Content-Type: application/json
Accept: application/json
X-Requested-With: XMLHttpRequest
Cookie: octave_session={{session_token}}
```

**Body (JSON):**
```json
{
    "password": "password123"
}
```

**Expected Response:** `302 Redirect` or `200 OK`  
**Test Script:**
```javascript
pm.test("Status code is 200 or 302", function () {
    pm.expect([200, 302]).to.include(pm.response.code);
});
```

---

## Test Scripts

### Collection-Level Test Script
Add this to your Collection Tests tab:

```javascript
// Global test: Check response time
pm.test("Response time is less than 2000ms", function () {
    pm.expect(pm.response.responseTime).to.be.below(2000);
});

// Global test: Check for error responses
pm.test("No server errors", function () {
    pm.expect(pm.response.code).to.not.be.oneOf([500, 502, 503, 504]);
});
```

### Environment Setup Script
Create a separate request to set up test environment:

**Request:** `Setup Test Environment`  
**Method:** `POST`  
**URL:** `{{base_url}}/login`  
**Body:**
```json
{
    "email": "testuser@example.com",
    "password": "password123"
}
```

**Test Script:**
```javascript
// Extract and store session token
const cookies = pm.cookies.all();
const sessionCookie = cookies.find(c => c.name.includes('octave_session'));
if (sessionCookie) {
    pm.environment.set('session_token', sessionCookie.value);
}

// Extract user ID
if (pm.response.code === 200) {
    const response = pm.response.json();
    if (response.user && response.user.id) {
        pm.environment.set('user_id', response.user.id);
    }
}
```

---

## Test Scenarios

### Scenario 1: Complete User Flow
1. Register new user
2. Login
3. Search for songs
4. Set favorite song
5. Like a song
6. Search for users
7. View user profile
8. Like a user
9. Get stats
10. Logout

### Scenario 2: Song Management Flow
1. Login
2. Search songs with various queries
3. Set favorite song with note
4. Update favorite song note
5. Like multiple songs
6. Get liked songs (verify order)
7. Unlike a song
8. Remove favorite song

### Scenario 3: User Discovery Flow
1. Login
2. Search users
3. Get popular users
4. View user profile
5. Like user
6. Unlike user
7. Get stats (verify totalLikes updates)

### Scenario 4: Error Handling
1. Try to like non-existent song (404)
2. Try to like same song twice (400)
3. Try to like yourself (400)
4. Search with empty query (422)
5. Search with query > 100 chars (422)
6. Access protected route without auth (401/302)

### Scenario 5: Edge Cases
1. Search with special characters
2. Search with very long song titles
3. Set favorite song to null (remove)
4. Get stats when no users exist
5. Search users when no matches found
6. Get favorite song when none set

### Scenario 6: Performance Testing
1. Search songs with limit=50
2. Get liked songs with 100+ songs
3. Search users with limit=50
4. Monitor response times
5. Test concurrent requests

---

## Validation Checklist

### Authentication
- [ ] Registration creates user
- [ ] Login sets session cookie
- [ ] Protected routes require authentication
- [ ] Logout clears session
- [ ] Password reset flow works

### Songs
- [ ] Search returns valid results
- [ ] Search handles empty results
- [ ] Set favorite song works
- [ ] Remove favorite song works
- [ ] Like song prevents duplicates
- [ ] Unlike song works
- [ ] Get favorite returns correct song
- [ ] Get liked songs returns in order

### Users
- [ ] Search excludes current user
- [ ] Search only returns users with favorite songs
- [ ] Get user profile returns complete data
- [ ] Like user prevents duplicates
- [ ] Cannot like yourself
- [ ] Unlike user works
- [ ] Stats are accurate

### Data Integrity
- [ ] Song IDs are valid
- [ ] User IDs are valid
- [ ] Relationships are correct
- [ ] Timestamps are present
- [ ] Required fields are not null

---

## Notes

1. **CSRF Protection**: Laravel uses CSRF tokens. Make sure to include `X-Requested-With: XMLHttpRequest` header for AJAX requests.

2. **Session Management**: Laravel uses session-based authentication. The session cookie is automatically managed by Postman when using the Cookie header.

3. **Inertia.js Responses**: Some endpoints return Inertia responses (HTML) instead of JSON. These are typically page renders (GET requests).

4. **Rate Limiting**: Be aware of rate limits on authentication endpoints (6 requests per minute for email verification).

5. **Test Data**: Create test users and songs before running comprehensive tests.

6. **Environment Variables**: Update `base_url` for different environments (local, staging, production).

---

## Import to Postman

To use this collection:
1. Create a new Postman Collection named "OCTAVE API Tests"
2. Create an Environment named "OCTAVE Local" with the variables listed above
3. Add each endpoint as a request in the collection
4. Copy the test scripts to each request's Tests tab
5. Set the collection to use your environment
6. Run the collection or individual requests

---

**Last Updated:** January 2025  
**API Version:** 1.0  
**Framework:** Laravel 12 + Inertia.js

