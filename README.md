# Cyberpunk Coding Challenge Platform

## 📝 Project Overview
This is a gamified coding challenge platform with a cyberpunk theme. Users complete coding challenges, earn street cred (points), purchase cyberware (equipment), battle in duels, join crews, and compete on leaderboards. The platform features a comprehensive JWT authentication system with automatic token refresh for seamless user experience.

## ✨ Features
- 🔐 **User Authentication** - Registration, login, JWT access/refresh tokens
- 🎯 **Coding Challenges** - Multiple difficulty levels (Easy/Medium/Hard)
- 🏆 **Street Cred System** - Points, ranks, and leaderboards
- ⚔️ **Duel System** - Turn-based battles with stat calculations
- 🛠️ **Cyberware Shop** - Purchasable equipment with stat bonuses
- 👥 **Crew System** - Join crews, view member leaderboards
- 🎖️ **Achievements** - Unlockable badges for accomplishments
- 🔥 **Daily Streaks** - Track consecutive login days
- 💸 **Transaction History** - Track all purchases and refunds

## 🛠️ Technology Stack
**Backend:**
- Node.js with Express.js
- MySQL Database
- JWT Authentication (dual-token system)
- bcrypt for password hashing

**Frontend:**
- Vanilla JavaScript (callback-based, no async/await)
- Bootstrap 5 for UI
- Dynamic page rendering

## 📦 Installation & Setup

### Prerequisites
- Node.js (v14+)
- MySQL Server
- npm

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Configure Environment
Create a `.env` file in the root directory:
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_DATABASE=bed_db
JWT_SECRET_KEY=SECRET12345!
JWT_EXPIRES_IN=15m
JWT_REFRESH_SECRET_KEY=REFRESH54321!
JWT_REFRESH_EXPIRES_IN=7d
```

### Step 3: Initialize Database
```bash
node src/configs/initTables.js
```
This creates 18 tables and populates them with sample data.

### Step 4: Start Development Server
```bash
npm run dev
```
Server runs on `http://localhost:3000`

---

## 🗄️ Database Schema (18 Tables)

### Table 1: User
Stores user account information
- `user_id` (PK), `username` (UNIQUE), `email` (UNIQUE), `password_hash`, `profile_picture_url`, `biography`, `role`, `created_at`

### Table 2: RefreshToken
Stores JWT refresh tokens for authentication persistence
- `token_id` (PK), `user_id`, `token` (TEXT), `expires_at`, `created_at`

### Table 3: StreetCred
Tracks user points and levels
- `street_cred_id` (PK), `user_id` (UNIQUE), `points`, `level`, `rank_title`, `last_updated`

### Table 4: WellnessCategory
Challenge categories
- `category_id` (PK), `name`, `description`

### Table 5: WellnessChallenge
Coding challenges
- `challenge_id` (PK), `title`, `description`, `difficulty`, `points`, `category_id`

### Table 6: UserCompletion
Tracks challenge completions
- `completion_id` (PK), `user_id`, `challenge_id`, `completed_at`

### Table 7: CyberwareCategory
Equipment categories
- `category_id` (PK), `name`, `description`

### Table 8: Cyberware
Shop items
- `cyberware_id` (PK), `name`, `description`, `category_id`, `attack_bonus`, `defense_bonus`, `health_bonus`, `price`, `image_url`, `is_available`

### Table 9: UserCyberware
User-owned items
- `user_cyberware_id` (PK), `user_id`, `cyberware_id`, `purchased_at`

### Table 10: UserEquippedCyberware
Currently equipped items
- `equipped_id` (PK), `user_id`, `cyberware_id` (UNIQUE), `equipped_at`

### Table 11: Transaction
Purchase/refund history
- `transaction_id` (PK), `user_id`, `cyberware_id`, `transaction_type`, `amount`, `transaction_date`

### Table 12: Duel
Battle records
- `duel_id` (PK), `challenger_id`, `opponent_id`, `winner_id`, `battle_log` (TEXT), `created_at`

### Table 13: Achievement
Available achievements
- `achievement_id` (PK), `title`, `description`, `icon`, `points_required`

### Table 14: UserAchievement
User-unlocked achievements
- `user_achievement_id` (PK), `user_id`, `achievement_id`, `unlocked_at`

### Table 15: Crew
Available crews
- `crew_id` (PK), `name`, `description`, `image_url`, `created_at`

### Table 16: CrewMember
Crew memberships
- `membership_id` (PK), `crew_id`, `user_id` (UNIQUE), `joined_at`

### Table 17: DailyStreak
Login streak tracking
- `streak_id` (PK), `user_id` (UNIQUE), `current_streak`, `longest_streak`, `last_login_date`, `created_at`

---

## 🚀 API Endpoints

### 🔐 Authentication & User Management

#### **POST** `/api/main/register`
Register a new user

**Request Body:**
```json
{
  "username": "player123",
  "email": "player@example.com",
  "password": "securepass"
}
```

**Response (201):**
```json
{
  "message": "User registered successfully!",
  "userId": 5,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### **POST** `/api/main/login`
Login existing user

**Request Body:**
```json
{
  "username": "player123",
  "password": "securepass"
}
```

**Response (200):**
```json
{
  "message": "Login successful!",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### **POST** `/api/users/refresh`
Refresh access token using refresh token

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "message": "Token refreshed successfully.",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

#### **POST** `/api/users/logout`
Logout and revoke refresh token

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

**Response (200):**
```json
{
  "message": "Logout successful."
}
```

---

#### **GET** `/api/users/:userId`
Get user profile by ID

**Response (200):**
```json
{
  "user_id": 1,
  "username": "player123",
  "email": "player@example.com",
  "profile_picture_url": "https://...",
  "biography": "Elite hacker",
  "role": "user",
  "created_at": "2025-01-15T10:30:00.000Z"
}
```

---

#### **PUT** `/api/users/:userId`
Update user profile (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "profile_picture_url": "https://...",
  "biography": "Updated bio"
}
```

**Response (200):**
```json
{
  "message": "User updated successfully."
}
```

---

### 🎯 Challenges

#### **GET** `/api/challenges`
Get all challenges (sorted by points ascending)

**Response (200):**
```json
[
  {
    "challenge_id": 1,
    "title": "Hello World",
    "description": "Print Hello World",
    "difficulty": "Easy",
    "points": 10,
    "category_name": "Basics"
  }
]
```

---

#### **GET** `/api/challenges/:challengeId`
Get challenge details

**Response (200):**
```json
{
  "challenge_id": 1,
  "title": "Hello World",
  "description": "Print Hello World",
  "difficulty": "Easy",
  "points": 10,
  "category_id": 1,
  "category_name": "Basics"
}
```

---

#### **POST** `/api/challenges/:challengeId/complete`
Mark challenge as completed (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (201):**
```json
{
  "message": "Challenge completed successfully!",
  "completionId": 42
}
```

**Response (400 - Already Completed):**
```json
{
  "message": "You have already completed this challenge."
}
```

---

#### **GET** `/api/challenges/user/completions`
Get user's completed challenges (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
[
  {
    "challenge_id": 1,
    "title": "Hello World",
    "completed_at": "2025-01-15T10:30:00.000Z"
  }
]
```

---

### 🏆 Street Cred & Leaderboard

#### **GET** `/api/streetcred`
Get all street cred ranks

**Response (200):**
```json
[
  {
    "rank_title": "Script Kiddie",
    "min_points": 0,
    "max_points": 99
  },
  {
    "rank_title": "Code Runner",
    "min_points": 100,
    "max_points": 299
  }
]
```

---

#### **GET** `/api/streetcred/me`
Get current user's street cred (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "street_cred_id": 1,
  "user_id": 1,
  "points": 150,
  "level": 3,
  "rank_title": "Code Runner",
  "last_updated": "2025-01-15T10:30:00.000Z"
}
```

---

#### **GET** `/api/leaderboard`
Get global leaderboard (top users by street cred)

**Response (200):**
```json
[
  {
    "user_id": 1,
    "username": "player123",
    "profile_picture_url": "https://...",
    "points": 500,
    "level": 10,
    "rank_title": "Elite Hacker"
  }
]
```

---

### 🛠️ Cyberware (Shop)

#### **GET** `/api/cyberware`
Get all available cyberware items

**Response (200):**
```json
[
  {
    "cyberware_id": 1,
    "name": "Neural Link",
    "description": "Basic interface",
    "category_name": "Neural",
    "attack_bonus": 5,
    "defense_bonus": 0,
    "health_bonus": 10,
    "price": 50,
    "image_url": "https://...",
    "is_available": 1
  }
]
```

---

#### **POST** `/api/cyberware/:cyberwareId/purchase`
Purchase cyberware item (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (201):**
```json
{
  "message": "Cyberware purchased successfully!"
}
```

**Response (400 - Insufficient Funds):**
```json
{
  "message": "Insufficient street cred to purchase this cyberware."
}
```

---

#### **GET** `/api/cyberware/user/inventory`
Get user's cyberware inventory (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
[
  {
    "user_cyberware_id": 1,
    "cyberware_id": 1,
    "name": "Neural Link",
    "attack_bonus": 5,
    "defense_bonus": 0,
    "health_bonus": 10,
    "purchased_at": "2025-01-15T10:30:00.000Z",
    "is_equipped": 1
  }
]
```

---

#### **POST** `/api/cyberware/:cyberwareId/equip`
Equip cyberware item (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "message": "Cyberware equipped successfully!"
}
```

---

#### **DELETE** `/api/cyberware/:cyberwareId/unequip`
Unequip cyberware item (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "message": "Cyberware unequipped successfully!"
}
```

---

#### **POST** `/api/cyberware/:cyberwareId/refund`
Refund cyberware item (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "message": "Cyberware refunded successfully! You received 45 street cred."
}
```

---

### ⚔️ Duels

#### **POST** `/api/duels/challenge`
Challenge another user to a duel (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Request Body:**
```json
{
  "opponentId": 2
}
```

**Response (201):**
```json
{
  "message": "Duel completed!",
  "duel": {
    "duel_id": 10,
    "challenger_id": 1,
    "opponent_id": 2,
    "winner_id": 1,
    "battle_log": "Turn 1: player123 attacks for 15 damage...",
    "created_at": "2025-01-15T10:30:00.000Z"
  }
}
```

---

#### **GET** `/api/duels/user/:userId`
Get user's duel history

**Response (200):**
```json
[
  {
    "duel_id": 10,
    "challenger_username": "player123",
    "opponent_username": "player456",
    "winner_username": "player123",
    "created_at": "2025-01-15T10:30:00.000Z"
  }
]
```

---

### 🎖️ Achievements

#### **GET** `/api/achievements`
Get all achievements

**Response (200):**
```json
[
  {
    "achievement_id": 1,
    "title": "First Steps",
    "description": "Complete your first challenge",
    "icon": "🎯",
    "points_required": 10
  }
]
```

---

#### **GET** `/api/achievements/user/:userId`
Get user's unlocked achievements

**Response (200):**
```json
[
  {
    "achievement_id": 1,
    "title": "First Steps",
    "description": "Complete your first challenge",
    "icon": "🎯",
    "unlocked_at": "2025-01-15T10:30:00.000Z"
  }
]
```

---

### 👥 Crews

#### **GET** `/api/crews`
Get all crews

**Response (200):**
```json
[
  {
    "crew_id": 1,
    "name": "Cyberpunks",
    "description": "Elite hackers",
    "image_url": "https://...",
    "member_count": 15,
    "created_at": "2025-01-01T00:00:00.000Z"
  }
]
```

---

#### **GET** `/api/crews/:crewId`
Get crew details with member leaderboard

**Response (200):**
```json
{
  "crew": {
    "crew_id": 1,
    "name": "Cyberpunks",
    "description": "Elite hackers",
    "image_url": "https://...",
    "created_at": "2025-01-01T00:00:00.000Z"
  },
  "members": [
    {
      "user_id": 1,
      "username": "player123",
      "profile_picture_url": "https://...",
      "points": 500,
      "level": 10
    }
  ]
}
```

---

#### **POST** `/api/crews/:crewId/join`
Join a crew (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (201):**
```json
{
  "message": "Successfully joined crew!"
}
```

---

#### **DELETE** `/api/crews/leave`
Leave current crew (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "message": "Successfully left crew."
}
```

---

### 🔥 Daily Streaks

#### **GET** `/api/streaks/user/:userId`
Get user's streak data

**Response (200):**
```json
{
  "streak_id": 1,
  "user_id": 1,
  "current_streak": 5,
  "longest_streak": 10,
  "last_login_date": "2025-01-15"
}
```

---

#### **POST** `/api/streaks/checkin`
Check in for daily streak (requires authentication)

**Headers:**
```
Authorization: Bearer <access_token>
```

**Response (200):**
```json
{
  "message": "Streak updated successfully!",
  "currentStreak": 6
}
```

---

## 🌐 Frontend Pages

### 📄 HTML Files

#### **index.html**
Landing page with hero section, features showcase, and call-to-action buttons for login/register.

#### **login.html**
User login form with username/password fields. Saves JWT access token and refresh token to localStorage on successful login.

#### **register.html**
User registration form with username, email, password fields. Automatically logs user in after registration.

#### **profile.html**
User profile page displaying:
- Profile picture and biography
- Street cred stats (points, level, rank)
- Edit profile functionality
- Duel history list
- Logout button

#### **challenges.html**
Challenge listing page with:
- All available challenges sorted by points (ascending)
- Difficulty badges (Easy/Medium/Hard)
- Complete challenge button
- "View Details" button (opens challenge-detail.html)

#### **challenge-detail.html**
Individual challenge view showing:
- Challenge title, description, difficulty
- Points reward
- Complete button
- Back to challenges link

#### **shop.html**
Cyberware shop page with:
- Available items for purchase
- Item stats (attack/defense/health bonuses)
- Purchase buttons
- User inventory section
- Equip/unequip/refund functionality

#### **duel.html**
Duel interface with:
- User selection dropdown
- Challenge to duel button
- Real-time battle log display
- Health bars for both fighters
- Winner announcement

#### **leaderboard.html**
Global leaderboard showing:
- Top users by street cred
- User profiles, points, levels
- Rank titles

#### **crews.html**
Crews page displaying:
- Available crews with descriptions
- Member counts
- Join/leave crew buttons
- Crew member leaderboards

#### **ranks.html**
Street cred ranks information showing:
- All rank tiers with point requirements
- Current user rank highlighted

#### **achievements.html**
Achievements page showing:
- All available achievements
- User's unlocked achievements
- Progress tracking

---

## 📜 JavaScript Files

### 📁 `/js/components/`

#### **navBar.js**
Dynamically generates navigation bar HTML. Injects navbar into pages based on user authentication state (logged in vs logged out).

#### **userNavbarToggle.js**
Toggles navbar links based on authentication. Hides protected links for guests, shows user-specific links for authenticated users.

---

### 📁 `/js/pages/`

#### **loginUser.js**
Handles login form submission:
- Validates input fields
- Sends POST request to `/api/main/login`
- Saves both access token and refresh token to localStorage
- Redirects to profile page on success

#### **registerUser.js**
Handles registration form submission:
- Validates username, email, password
- Sends POST request to `/api/main/register`
- Saves both tokens to localStorage
- Auto-redirects to profile page

#### **profile.js**
Manages profile page:
- Fetches user data with GET `/api/users/:userId`
- Displays street cred stats
- Loads duel history
- Edit profile form with PUT `/api/users/:userId`
- Logout functionality (deletes refresh token from server)

#### **challenges.js**
Challenge listing page logic:
- Fetches all challenges with GET `/api/challenges`
- Displays challenges sorted by points
- Complete button sends POST `/api/challenges/:id/complete`
- Shows completion alerts

#### **challenge-detail.js**
Individual challenge page:
- Extracts challenge ID from URL parameters
- Fetches challenge details with GET `/api/challenges/:id`
- Complete challenge functionality

#### **shop.js**
Shop page logic:
- Fetches cyberware items with GET `/api/cyberware`
- Fetches user inventory with GET `/api/cyberware/user/inventory`
- Purchase: POST `/api/cyberware/:id/purchase`
- Equip: POST `/api/cyberware/:id/equip`
- Unequip: DELETE `/api/cyberware/:id/unequip`
- Refund: POST `/api/cyberware/:id/refund`

#### **duel.js**
Duel interface logic:
- Fetches all users for opponent selection
- Initiates duel with POST `/api/duels/challenge`
- Displays turn-by-turn battle log
- Animates health bars
- Shows winner announcement

#### **leaderboard.js**
Leaderboard page:
- Fetches top users with GET `/api/leaderboard`
- Displays ranked list with profiles

#### **crews.js**
Crews page logic:
- Fetches all crews with GET `/api/crews`
- Fetches crew details with GET `/api/crews/:id`
- Join crew: POST `/api/crews/:id/join`
- Leave crew: DELETE `/api/crews/leave`
- Displays crew member leaderboards

#### **ranks.js**
Ranks information page:
- Fetches all rank tiers with GET `/api/streetcred`
- Fetches current user rank with GET `/api/streetcred/me`
- Highlights user's current rank

#### **achievements.js**
Achievements page:
- Fetches all achievements with GET `/api/achievements`
- Fetches user achievements with GET `/api/achievements/user/:userId`
- Displays unlocked vs locked achievements

---

### 📁 `/js/services/`

#### **queryCmds.js**
Reusable fetch wrapper for all API calls:
- `fetchMethod(url, method, data, callback, retryCount)`
- Handles GET, POST, PUT, DELETE requests
- Automatically attaches JWT token to Authorization header
- **Auto-refresh on 401**: Intercepts 401 errors, refreshes access token using refresh token, retries original request
- Redirects to login only if refresh fails
- Centralized error handling

#### **getCurrentURL.js**
Returns the current base URL for API calls (e.g., `http://localhost:3000`). Allows switching between development and production environments.

---

### 📁 `/js/utils/`

#### **auth.js**
Authentication utilities:
- `saveToken(token, refreshToken)` - Stores both tokens in localStorage
- `getToken()` - Retrieves access token
- `getRefreshToken()` - Retrieves refresh token
- `refreshAccessToken(callback)` - Calls `/api/users/refresh` to get new access token
- `isAuthenticated()` - Checks if user is logged in
- `logout()` - Calls `/api/users/logout` to delete refresh token from database, clears localStorage, redirects to login

#### **ui.js**
UI helper functions:
- `showAlert(message, type, containerId)` - Displays Bootstrap alerts (success/danger/info)
- Automatically finds alert containers in pages
- Auto-dismisses alerts after 5 seconds

---

## 🔄 Authentication Flow (JWT Refresh Token System)

### Initial Login/Register
1. User submits credentials
2. Server validates and generates:
   - **Access Token** (expires in 15 minutes)
   - **Refresh Token** (expires in 7 days, stored in database)
3. Both tokens sent to frontend
4. Frontend saves both tokens in localStorage

### Making API Requests
1. Frontend sends request with `Authorization: Bearer <access_token>`
2. Server validates access token with `verifyToken` middleware
3. If valid, request proceeds
4. If expired (401), frontend intercepts error

### Automatic Token Refresh (Transparent to User)
1. **queryCmds.js** detects 401 Unauthorized response
2. Automatically calls `/api/users/refresh` with refresh token
3. Server validates refresh token against database
4. If valid:
   - Generates new 15-minute access token
   - Returns to frontend
   - Frontend saves new token
   - Retries original request with new token
5. If refresh token invalid/expired:
   - Redirects to login page

### Logout
1. User clicks logout button
2. Frontend calls POST `/api/users/logout` with refresh token
3. Server deletes refresh token from database (prevents reuse)
4. Frontend clears localStorage
5. User redirected to login page

### Security Features
- Access tokens expire quickly (15 min) - limits damage if stolen
- Refresh tokens stored in database - can be revoked server-side
- Refresh tokens deleted on logout - prevents session hijacking
- No password stored in tokens - only `userId` and `timestamp`

---

## 🏗️ Project Architecture

### MVC Pattern
- **Models** - Database queries (error-first callbacks)
- **Controllers** - Business logic (error-first callbacks)
- **Routes** - Middleware chains
- **Middleware** - Authentication, response formatting, bcrypt

### Middleware Chains
Requests flow through multiple middleware functions:
```
Request → Middleware 1 → Middleware 2 → Controller → Response Middleware → Response
```

Example (Login):
```
POST /api/main/login
  → login() // validate credentials
  → comparePassword() // verify password
  → generateToken() // create access token
  → generateRefreshToken() // create refresh token
  → saveRefreshToken() // store in database
  → sendTokens() // send both tokens to frontend
```

### Callback Pattern (CA1/CA2 Compliance)
All backend code uses error-first callbacks:
```javascript
modelFunction(params, (err, result) => {
  if (err) return callback(err);
  // process result
  callback(null, result);
});
```

**NO async/await allowed** - all code is callback-based for guideline compliance.

---

## 📐 Guidelines Compliance (CA1/CA2)

### ✅ Backend Rules
- ✅ No `async/await` keywords
- ✅ No `Promise` constructors
- ✅ Error-first callbacks only: `(err, result) => {}`
- ✅ No SQL queries in controllers (all in models)
- ✅ No foreign keys in `initTables.js`
- ✅ Middleware chains instead of nested callbacks
- ✅ Strict MVC separation

### ✅ Database Rules
- ✅ `DROP TABLE IF EXISTS` before table creation
- ✅ `CREATE TABLE` without `IF NOT EXISTS`
- ✅ No `FOREIGN KEY` constraints in `initTables.js`
- ✅ Proper table numbering (1-17)

### ✅ Frontend Rules
- ✅ Callback-based fetch wrappers
- ✅ No async/await in frontend JavaScript
- ✅ Centralized error handling
- ✅ Modular file organization

---

## 📂 Project Structure
```
├── index.js                    # Entry point
├── package.json                # Dependencies
├── .env                        # Environment variables
├── public/                     # Frontend
│   ├── *.html                  # 13 HTML pages
│   ├── css/                    # Styles
│   │   ├── base.css
│   │   ├── color.css
│   │   ├── style.css
│   │   └── components/         # Component styles
│   └── js/
│       ├── components/         # Reusable UI components
│       ├── pages/              # Page-specific logic
│       ├── services/           # API wrappers
│       └── utils/              # Auth & UI helpers
├── src/                        # Backend
│   ├── app.js                  # Express app setup
│   ├── configs/                # Database setup
│   │   ├── createSchema.js     # Create database
│   │   └── initTables.js       # Initialize tables
│   ├── controllers/            # Business logic
│   ├── middleware/             # Auth, bcrypt, response
│   ├── models/                 # Database queries
│   ├── routes/                 # API endpoints
│   └── services/               # Helper services
└── README.md                   # This file
```

---

## 🎮 Usage Flow

### New User Journey
1. Register at `/register.html`
2. Complete challenges at `/challenges.html`
3. Earn street cred and level up
4. Purchase cyberware at `/shop.html`
5. Equip items to boost stats
6. Challenge other users to duels at `/duel.html`
7. Join a crew at `/crews.html`
8. Compete on leaderboards at `/leaderboard.html`
9. Unlock achievements at `/achievements.html`

### Key Features
- **Automatic Token Refresh**: Users stay logged in for 7 days without re-entering credentials
- **Real-time Battle System**: Turn-based combat with stat calculations
- **Gamification**: Points, levels, ranks, achievements, streaks
- **Social Features**: Crews, leaderboards, duels

---

## 🐛 Troubleshooting

### Database Issues
```bash
# Reinitialize database
node src/configs/initTables.js
```

### Token Issues
- Clear localStorage in browser DevTools
- Re-login to get fresh tokens

### Port Already in Use
```bash
# Kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

---

## 📝 Notes
- All passwords hashed with bcrypt (10 salt rounds)
- JWT tokens signed with HS256 algorithm
- Frontend uses Bootstrap 5 for responsive design
- Database initialized with 4 sample users (passwords: "password")
- No external API dependencies


# references 
https://cyberpunk2077.wiki.fextralife.com/Cyberpunk+2077+Wiki (for All images)
