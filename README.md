# 🧠 Mood-Based Smart Notes API + EJS Frontend

A production-ready app built with **Node.js**, **Express.js**, **MongoDB**, and **EJS** that lets users
manage personal notes with **automatic mood detection**, **analytics**, and a browser UI.

---

## 📁 Project Structure

```
mood-notes-api/
├── src/
│   ├── config/
│   │   └── db.js              ← MongoDB connection
│   ├── models/
│   │   ├── User.js            ← User schema + bcrypt hashing
│   │   └── Note.js            ← Note schema with mood field
│   ├── controllers/
│   │   ├── authController.js  ← Signup, Login, GetMe logic
│   │   └── noteController.js  ← CRUD + Stats logic
│   ├── routes/
│   │   ├── authRoutes.js      ← /api/auth/* routes
│   │   └── noteRoutes.js      ← /api/notes/* routes
│   │   └── webRoutes.js       ← frontend page routes
│   ├── middleware/
│   │   └── authMiddleware.js  ← JWT verification
│   ├── utils/
│   │   └── moodAnalyzer.js    ← Keyword-based mood detection
│   ├── views/                 ← EJS templates
│   ├── public/                ← Frontend CSS/JS
│   └── app.js                 ← Express app entry point
├── .env                       ← Environment variables (gitignored)
├── .env.example               ← Template for .env
├── .gitignore
└── package.json
```

---

## ⚙️ Setup Instructions

### Step 1: Prerequisites

Make sure you have installed:
- [Node.js](https://nodejs.org) (v16 or higher) — `node --version`
- [MongoDB](https://www.mongodb.com/try/download/community) (local) OR a [MongoDB Atlas](https://cloud.mongodb.com) account
- [Postman](https://www.postman.com/downloads/) for API testing

### Step 2: Clone / Download the Project

```bash
# If using git:
git clone <your-repo-url>
cd mood-notes-api

# Or just navigate to the project folder:
cd mood-notes-api
```

### Step 3: Install Dependencies

```bash
npm install
```

This installs all packages listed in `package.json`:
- `express` — Web framework
- `ejs` — Server-side templating for frontend pages
- `mongoose` — MongoDB ODM
- `bcryptjs` — Password hashing
- `jsonwebtoken` — JWT authentication
- `dotenv` — Environment variables
- `axios` — HTTP client for external API
- `nodemon` — Auto-restart on file changes (dev)

### Step 4: Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env
```

Open `.env` and fill in your values:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/mood_notes_db
JWT_SECRET=your_super_secret_key_make_it_long_and_random
JWT_EXPIRES_IN=7d
QUOTE_API_URL=https://api.quotable.io/random
```

### Step 5: MongoDB Setup

**Option A — Local MongoDB:**
1. Start MongoDB: `mongod` (or use MongoDB Compass)
2. Use: `MONGO_URI=mongodb://localhost:27017/mood_notes_db`

**Option B — MongoDB Atlas (Cloud):**
1. Go to [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a free cluster
3. Click "Connect" → "Connect your application"
4. Copy the connection string
5. Replace `<password>` with your actual password
6. Use: `MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/mood_notes_db`

### Step 6: Run the Project

```bash
# Development mode (auto-restarts with nodemon):
npm run dev

# Production mode:
npm start
```

You should see:
```
╔════════════════════════════════════════════╗
║    🚀 Mood-Based Smart Notes API           ║
╠════════════════════════════════════════════╣
║  Server  : http://localhost:5000           ║
║  Mode    : development                     ║
╚════════════════════════════════════════════╝

⏳ Connecting to MongoDB...
✅ MongoDB Connected: localhost
📦 Database: mood_notes_db
```

---

## 🔗 API Endpoints

### Frontend Pages

| Method | Route | Description |
|--------|-------|-------------|
| GET | `/` | Landing page |
| GET | `/login` | Login page |
| GET | `/signup` | Signup page |
| GET | `/dashboard` | Notes dashboard (requires login token in browser) |

### Authentication Endpoints

| Method | Endpoint | Description | Protected |
|--------|----------|-------------|-----------|
| POST | `/api/auth/signup` | Register new user | ❌ No |
| POST | `/api/auth/login` | Login & get JWT | ❌ No |
| GET | `/api/auth/me` | Get current user | ✅ Yes |

### Notes Endpoints

| Method | Endpoint | Description | Protected |
|--------|----------|-------------|-----------|
| POST | `/api/notes` | Create note (auto mood) | ✅ Yes |
| GET | `/api/notes` | Get all notes | ✅ Yes |
| GET | `/api/notes/stats` | Mood analytics | ✅ Yes |
| GET | `/api/notes/:id` | Get single note | ✅ Yes |
| DELETE | `/api/notes/:id` | Delete a note | ✅ Yes |

---

## 🧪 Postman Testing Guide

### Step 1: Health Check

```
GET http://localhost:5000/
```

Expected result:
Loads the Mood Notes landing page.

API health response:

```
GET http://localhost:5000/api
```

Expected response:
```json
{
  "success": true,
  "message": "🎉 Mood-Based Smart Notes API is running!"
}
```

---

### Step 2: Register a User

```
POST http://localhost:5000/api/auth/signup
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

Expected response:
```json
{
  "success": true,
  "message": "Account created successfully! Welcome aboard 🎉",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "64abc123...",
    "name": "John Doe",
    "email": "john@example.com",
    "createdAt": "2024-01-15T10:00:00.000Z"
  }
}
```

**📌 Save the `token` value for subsequent requests!**

---

### Step 3: Login

```
POST http://localhost:5000/api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "password123"
}
```

Expected response:
```json
{
  "success": true,
  "message": "Welcome back, John Doe! 👋",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Step 4: Setting Up JWT in Postman

For all protected routes:
1. In Postman, go to the **Headers** tab
2. Add header: `Authorization` : `Bearer YOUR_TOKEN_HERE`

Or use the **Authorization** tab:
1. Type: `Bearer Token`
2. Paste your token

---

### Step 5: Create Notes (Try Different Moods)

**Happy Note:**
```
POST http://localhost:5000/api/notes
Authorization: Bearer YOUR_TOKEN
Content-Type: application/json

{
  "title": "Amazing Day!",
  "content": "I feel so happy and grateful today. Everything is wonderful and awesome!"
}
```

**Sad Note:**
```json
{
  "title": "Feeling Low",
  "content": "I feel sad and lonely today. Missing my old friends and feeling hopeless."
}
```

**Angry Note:**
```json
{
  "title": "So Frustrated",
  "content": "I am so angry and frustrated with this unfair situation. I hate how this turned out."
}
```

**Neutral Note:**
```json
{
  "title": "Today's Tasks",
  "content": "Completed the project documentation and attended two meetings."
}
```

Expected response:
```json
{
  "success": true,
  "message": "Note created successfully!",
  "note": {
    "id": "64def456...",
    "title": "Amazing Day!",
    "content": "I feel so happy and grateful today...",
    "mood": "happy",
    "moodEmoji": "😊",
    "createdAt": "2024-01-15T10:05:00.000Z"
  },
  "moodAnalysis": {
    "detectedMood": "happy",
    "confidence": "60%",
    "matchedKeywords": ["happy", "grateful", "wonderful", "awesome"]
  },
  "motivationalQuote": {
    "quote": "The only way to do great work is to love what you do.",
    "author": "Steve Jobs"
  }
}
```

---

### Step 6: Get All Notes

```
GET http://localhost:5000/api/notes
Authorization: Bearer YOUR_TOKEN
```

**Filter by mood:**
```
GET http://localhost:5000/api/notes?mood=happy
Authorization: Bearer YOUR_TOKEN
```

---

### Step 7: Get Single Note

```
GET http://localhost:5000/api/notes/64def456...
Authorization: Bearer YOUR_TOKEN
```

Replace `64def456...` with an actual note ID from the previous response.

---

### Step 8: Analytics / Stats

```
GET http://localhost:5000/api/notes/stats
Authorization: Bearer YOUR_TOKEN
```

Expected response:
```json
{
  "success": true,
  "totalNotes": 9,
  "moodBreakdown": {
    "happy": 4,
    "sad": 2,
    "angry": 1,
    "anxious": 0,
    "excited": 0,
    "neutral": 2
  },
  "dominantMood": {
    "mood": "happy",
    "emoji": "😊",
    "count": 4
  },
  "percentages": {
    "happy": "44%",
    "sad": "22%",
    "angry": "11%",
    "anxious": "0%",
    "excited": "0%",
    "neutral": "22%"
  }
}
```

---

### Step 9: Delete a Note

```
DELETE http://localhost:5000/api/notes/64def456...
Authorization: Bearer YOUR_TOKEN
```

---

## 🧠 Mood Detection Logic

The `moodAnalyzer.js` utility scans note content for keywords:

| Mood | Sample Keywords |
|------|----------------|
| 😊 happy | happy, joy, great, awesome, love, grateful, celebrate |
| 😢 sad | sad, lonely, hopeless, cry, heartbroken, grief, miss |
| 😠 angry | angry, frustrated, mad, hate, furious, unfair, betrayed |
| 😰 anxious | anxious, worried, nervous, stress, panic, overwhelmed |
| 🎉 excited | excited, pumped, motivated, inspired, can't wait, eager |
| 😐 neutral | (default when no keywords match) |

---

## 📚 Syllabus Concepts Used

| Concept | Where Used |
|---------|-----------|
| `require()` | Every file imports modules |
| Requiring own files | Controllers require models, routes require controllers |
| 3rd party modules | express, mongoose, bcrypt, jwt, axios, dotenv |
| nodemon | `npm run dev` uses nodemon for auto-restart |
| User input via APIs | All data comes via POST/GET request bodies |
| JSON handling | `express.json()`, `res.json()`, `req.body` |
| Arrow functions | Used throughout all controllers and utilities |
| Debugging | `console.log()` at every key step |
| Reusable functions | `analyzeMood()`, `getMoodEmoji()`, `generateToken()` |
| async/await | All database and API calls |
| try/catch | Every controller has error handling |
| Environment variables | `.env` + `process.env.*` everywhere |
| Mongoose schemas | User.js and Note.js with validation |

---

## 🌟 Bonus Feature

The API automatically fetches a **motivational quote** from [api.quotable.io](https://api.quotable.io) when you create a note. If the external API is unavailable, the note is still created successfully.

---

## 🛠️ Common Issues & Fixes

**MongoDB connection refused:**
- Make sure MongoDB is running: `mongod`
- Check your `MONGO_URI` in `.env`

**JWT invalid token:**
- Make sure you prefix with `Bearer ` in the Authorization header
- Token may have expired — log in again to get a fresh token

**Port already in use:**
- Change `PORT=5001` in `.env`
- Or kill the process: `lsof -ti:5000 | xargs kill`
