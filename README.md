# Fieldnotes — Full-Stack Blog App

A full-stack blog application where authenticated users can register, sign in, and create, view, edit, and delete their own blog posts. Built with **Next.js 16 (App Router)** on the frontend and **Express 5 + MongoDB + Redis** on the backend.

---

## Tech Stack

### Frontend (`/frontend`)
- **Next.js 16.5.3** (App Router, Turbopack, `cacheComponents`, `partialPrefetching`)
- **React 19.3.1**
- **Tailwind CSS 4**
- **Zustand 5** for client state (`authStore`, `postStore`)
- **Axios** (with Bearer header + `httpOnly` cookie credentials)
- **react-toastify** for toast notifications
- **react-icons** for UI icons

### Backend (`/backend`)
- **Node.js (ES Modules)** + **Express 5.1**
- **MongoDB** with **Mongoose 8**
- **Redis 7** (via **ioredis**) for per-user response caching
- **JWT (`jsonwebtoken`)** + **bcryptjs** for authentication and password hashing
- **Helmet** & **CORS** (`credentials: true`) for HTTP security

### Infrastructure
- **Docker Compose** for running Redis (`blog-redis` container)

---

## What Has Been Implemented

### Authentication & Authorization
- User registration (`POST /api/auth/register`) and login (`POST /api/auth/login`) with password hashing (`bcryptjs`)
- Dual auth transport: JWT returned in JSON (stored in `localStorage` for client Axios calls) **and** set as an `httpOnly` `auth-token` cookie for Next.js Server Components / SSR
- Sign out (`POST /api/auth/logout`) clears the `httpOnly` cookie, removes `localStorage`, and resets cached posts in Zustand so switching accounts never leaks previous user data
- Current user endpoint (`GET /api/auth/me`)
- Protected blog routes (`GET`, `POST`, `PATCH`, `DELETE /api/posts`) accepting either `Authorization: Bearer <token>` or the `auth-token` cookie

### Blog Management (CRUD)
- User-scoped blog listing: each logged-in user fetches only their own posts (`authorId` filter)
- **Add blog** modal popup
- **Edit blog** button on each card opening the modal pre-filled with that post's title and content
- **Delete blog** red button opening a confirmation popup before calling `DELETE /api/posts/:id`
- **Dedicated blog detail page** (`/blogs/[id]`) with a custom `not-found.js` fallback
- Shared **pagination size** (`BLOGS_PAGE_SIZE = 6` in `frontend/lib/pagination.js`) synced across SSR initial load, client pagination, delete refetch, and Redis cache keys
- Server-side ownership enforcement on view, edit, and delete (`403` for non-owners)

### Rendering Architecture (Next.js 16)
- **SSG (`○`)**: `/login` and `/register` keep static Server Component shells while interactive forms run in Client Components (`LoginForm.js`, `RegisterForm.js`)
- **Dynamic SSR (`◐`)**: `/dashboard`, `/blogs`, and `/blogs/[id]` read the `httpOnly` `auth-token` cookie via `cookies()` inside `<Suspense>`, fetch with `cache: "no-store"`, and redirect unauthenticated users to `/login`
- **Deterministic date formatting**: Shared `Intl.DateTimeFormat` (`en-US`, `UTC`) in `frontend/lib/formatDate.js` prevents server/client hydration mismatches
- **Navbar hydration**: `AuthenticatedNavbar` uses `useSyncExternalStore` and is wrapped in `<Suspense>` inside `app/layout.js`

### Redis Caching
- Per-user list caching with versioned keys (`posts:list:<authorId>:version` and `posts:list:<authorId>:v<version>:page:<page>:size:<pageSize>`) with a **300s (5m)** TTL
- Single post caching (`post:<id>`) with ownership verification on cache hits and **300s** TTL
- Automatic cache invalidation (`INCR` on the user's list version + `SET`/`DEL` on `post:<id>`) whenever a post is created, updated, or deleted

---

## Project Structure

```text
blog app/
├── .gitignore
├── docker-compose.yml          # Redis 7 container (blog-redis)
├── backend/
│   ├── server.js               # Express entry point
│   ├── jwt.js                  # JWT sign/verify helpers
│   ├── redisClient.js          # ioredis connection
│   ├── db/connectDB.js         # Mongoose connection
│   ├── models/                 # User, Post schemas
│   ├── controllers/            # authController, postController
│   ├── middleware/             # authMiddleware, errorMiddleware
│   └── routes/                 # authRoutes, postRoutes
└── frontend/
    ├── next.config.mjs         # cacheComponents & partialPrefetching
    ├── app/
    │   ├── layout.js
    │   ├── (public)/login/     # SSG page + LoginForm client component
    │   ├── (public)/register/  # SSG page + RegisterForm client component
    │   ├── dashboard/page.js   # SSR authenticated dashboard
    │   ├── blogs/
    │   │   ├── page.js         # SSR user-scoped blogs loader
    │   │   ├── BlogsClient.js  # Add / Edit / Delete modals & pagination
    │   │   └── [id]/           # SSR blog detail & not-found page
    │   └── components/
    │       └── AuthenticatedNavbar.js
    ├── lib/
    │   ├── api.js              # Axios client (Bearer + credentials)
    │   ├── postsServer.js      # Server fetch helpers
    │   ├── pagination.js       # Shared BLOGS_PAGE_SIZE constant
    │   └── formatDate.js       # Deterministic UTC date formatter
    └── stores/
        ├── authStore.js        # Zustand auth state
        └── postStore.js        # Zustand posts state & CRUD actions
```

---

## How to Start

### Prerequisites
- **Node.js** (v20+ recommended)
- **MongoDB** running locally (or a MongoDB connection URI)
- **Docker** (to run Redis via `docker-compose.yml`)

### 1. Start Redis
From the project root:
```bash
docker compose up -d
```
Verify Redis is healthy:
```bash
docker exec -it blog-redis redis-cli ping
# Expected: PONG
```

### 2. Configure & Start the Backend
Create `backend/.env`:
```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/blog
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=1d
CLIENT_ORIGIN=http://localhost:3000
```

Install dependencies and start the dev server:
```bash
cd backend
npm install
npm run dev
```
The API will run at `http://localhost:5000` (health check: `GET http://localhost:5000/health`).

### 3. Configure & Start the Frontend
Optional: create `frontend/.env.local` if your backend runs on a different URL:
```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
BACKEND_URL=http://localhost:5000/api
```

Install dependencies and start the dev server:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## API Endpoints

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/health` | No | Server health check |
| `POST` | `/api/auth/register` | No | Register user & set `auth-token` cookie |
| `POST` | `/api/auth/login` | No | Sign in & set `auth-token` cookie |
| `POST` | `/api/auth/logout` | No | Clear `auth-token` cookie |
| `GET` | `/api/auth/me` | Yes | Return the current authenticated user |
| `GET` | `/api/posts?page=1&pageSize=6` | Yes | List the logged-in user's posts (Redis cached) |
| `GET` | `/api/posts/:id` | Yes | Get one post owned by the user (Redis cached) |
| `POST` | `/api/posts` | Yes | Create a new post |
| `PATCH` | `/api/posts/:id` | Yes | Update an owned post |
| `DELETE` | `/api/posts/:id` | Yes | Delete an owned post |

---

## Useful Commands

### Inspect Redis Cache
```bash
docker exec -it blog-redis redis-cli KEYS "*"
docker exec -it blog-redis redis-cli MONITOR
```

### Frontend Lint & Production Build
```bash
cd frontend
npm run lint
npm run build
npm run start
```
