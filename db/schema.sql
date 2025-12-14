-- Enable pgcrypto for gen_random_uuid()
create extension if not exists pgcrypto;

-- Users
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  username text unique not null,
  full_name text,
  bio text,
  profile_image text,
  created_at timestamp default now()
);

-- Posts
create table if not exists posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  caption text,
  image_url text not null,
  created_at timestamp default now()
);

-- Likes
create table if not exists likes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  post_id uuid references posts(id) on delete cascade,
  created_at timestamp default now(),
  unique(user_id, post_id)
);

-- Comments
create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete cascade,
  post_id uuid references posts(id) on delete cascade,
  comment text not null,
  created_at timestamp default now()
);

-- Follows
create table if not exists follows (
  id uuid primary key default gen_random_uuid(),
  follower_id uuid references users(id) on delete cascade,
  following_id uuid references users(id) on delete cascade,
  created_at timestamp default now(),
  unique(follower_id, following_id)
);
