# 📸 InstaLite — Mini Instagram Clone

A lightweight Instagram-style web app built with **Next.js** and **Supabase**.  
Users can sign up, post photos, follow others, like and comment on posts, and view a personalized feed.

---

## 🚀 Tech Stack

| Layer | Technology |
|--------|-------------|
| **Frontend** | Next.js (App Router), React, Tailwind CSS |
| **Backend** | Next.js API Routes |
| **Auth & Database** | Supabase |
| **State Management** | React Hooks / Context API |
| **Deployment** | Vercel |

---

## 🔑 Core Features

### 👤 Authentication (via Supabase)
- User signup / login using Supabase Auth.
- Passwords securely handled by Supabase (no manual hashing).
- Persistent sessions stored via JWT.
- Auth context for protecting routes on the client side.

### 👥 Follow System
- Follow / unfollow other users.
- Followers and following counts visible on profile.
- “Feed” page only shows posts from followed users.

### 🖼️ Posts
- Authenticated users can create posts with:
  - **Image URL**
  - **Caption**
- Posts show username, caption, likes, and comments.

### ❤️ Likes
- Users can like or unlike posts.
- Real-time like count updates.

### 💬 Comments
- Users can comment on posts.
- Each comment displays the commenter’s username and message.

### 📰 Feed
- Displays posts from users the logged-in user follows.
- Sorted by newest first.

---

## 🧱 Database Schema (Supabase Tables)

### `profiles`
| Column | Type | Description |
|---------|------|-------------|
| id | uuid | Primary key (matches Supabase auth user id) |
| username | text | Unique username |
| avatar_url | text | Profile picture URL |
| bio | text | Optional bio |
| created_at | timestamp | Default: now() |

### `posts`
| Column | Type | Description |
|---------|------|-------------|
| id | uuid | Primary key |
| user_id | uuid | References profiles(id) |
| image_url | text | Image link |
| caption | text | Post caption |
| created_at | timestamp | Default: now() |

### `follows`
| Column | Type | Description |
|---------|------|-------------|
| follower_id | uuid | References profiles(id) |
| following_id | uuid | References profiles(id) |
| created_at | timestamp | Default: now() |

### `likes`
| Column | Type | Description |
|---------|------|-------------|
| id | uuid | Primary key |
| post_id | uuid | References posts(id) |
| user_id | uuid | References profiles(id) |
| created_at | timestamp | Default: now() |

### `comments`
| Column | Type | Description |
|---------|------|-------------|
| id | uuid | Primary key |
| post_id | uuid | References posts(id) |
| user_id | uuid | References profiles(id) |
| content | text | Comment text |
| created_at | timestamp | Default: now() |

---

## 🧩 Folder Structure

```
instalite/
│
├── app/
│   ├── (auth)/              # login, signup pages
│   ├── feed/                # home feed
│   ├── profile/[id]/        # user profiles
│   ├── post/[id]/           # post details
│   ├── create/              # new post form
│   └── layout.tsx           # global layout
│
├── lib/
│   ├── supabaseClient.ts    # Supabase initialization
│   └── authContext.tsx      # Auth provider
│
├── components/
│   ├── PostCard.tsx
│   ├── CommentBox.tsx
│   ├── FollowButton.tsx
│   ├── Navbar.tsx
│   └── Loader.tsx
│
├── public/
│   └── logo.svg
│
├── .env.local
├── package.json
└── README.md
```

---

## ⚙️ Setup Instructions

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/instalite.git
cd instalite
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Create a Supabase Project
- Go to [https://supabase.com](https://supabase.com)
- Create a new project.
- Copy your **API URL** and **anon key** from the Project Settings → API section.

### 4. Configure Environment Variables
Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
```

### 5. Initialize Supabase Tables
Go to your Supabase SQL Editor and run the schema setup given above for:
`profiles`, `posts`, `follows`, `likes`, `comments`.

### 6. Run the App
```bash
npm run dev
```
App will start on [http://localhost:3000](http://localhost:3000)

---

## 🧠 Notes

- This project uses **Supabase Row Level Security (RLS)** for access control.
- Add **Policies** in Supabase for each table to restrict read/write to authenticated users only.
- Store tokens via `supabase.auth` in local storage.
- You can deploy directly to **Vercel** with your `.env.local` secrets.

---

## 💡 Future Improvements
- Image uploads (via Supabase Storage)
- Infinite scroll feed
- Notifications system
- Dark mode

---

## 🧑‍💻 Author
**Shraddha Thakur**  
Full Stack Developer | Next.js • Supabase • Tailwind CSS  
📧 [st892514@gmail.com]  

---

## 📄 License
MIT License — free to use and modify.
