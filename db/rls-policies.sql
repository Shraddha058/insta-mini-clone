-- Row Level Security policies for insta-mini-clone
-- Run these in Supabase SQL editor after you've applied the schema.

-- Enable RLS on tables
ALTER TABLE IF EXISTS posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS follows ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS users ENABLE ROW LEVEL SECURITY;

-- USERS
-- Allow anyone to SELECT basic profile fields
CREATE POLICY "Public select users" ON users
  FOR SELECT
  USING (true);

-- Allow authenticated user to INSERT their own user row (for client upsert flows)
CREATE POLICY "Authenticated insert users" ON users
  FOR INSERT
  WITH CHECK (auth.uid() = id OR auth.uid() IS NOT NULL);

-- Allow authenticated users to update their own profile
CREATE POLICY "Users update self" ON users
  FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- POSTS
-- Public read access to posts
CREATE POLICY "Public select posts" ON posts
  FOR SELECT
  USING (true);

-- Allow authenticated users to insert posts as themselves
CREATE POLICY "Users insert posts" ON posts
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow post owner to update or delete
CREATE POLICY "Users modify own posts" ON posts
  FOR UPDATE, DELETE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- LIKES
-- Allow public read of likes (counts) if needed
CREATE POLICY "Public select likes" ON likes
  FOR SELECT
  USING (true);

-- Allow authenticated users to insert a like as themselves
CREATE POLICY "Users insert likes" ON likes
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Allow like owner to delete their like
CREATE POLICY "Users delete own likes" ON likes
  FOR DELETE
  USING (auth.uid() = user_id);

-- COMMENTS
CREATE POLICY "Public select comments" ON comments
  FOR SELECT
  USING (true);

CREATE POLICY "Users insert comments" ON comments
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users modify own comments" ON comments
  FOR UPDATE, DELETE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- FOLLOWS
CREATE POLICY "Public select follows" ON follows
  FOR SELECT
  USING (true);

CREATE POLICY "Users insert follows" ON follows
  FOR INSERT
  WITH CHECK (auth.uid() = follower_id);

CREATE POLICY "Users delete own follows" ON follows
  FOR DELETE
  USING (auth.uid() = follower_id);

-- Note: service role (server-side) operations are not subject to RLS. Use the
-- SUPABASE_SERVICE_ROLE_KEY for trusted server-side tasks like seeding.
