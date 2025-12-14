#!/usr/bin/env node
/*
  Server-side seeder for insta-mini-clone

  Usage:
    SUPABASE_URL=https://... SUPABASE_SERVICE_ROLE_KEY=your_service_role_key node scripts/seed-sample.js

  This script uses the Supabase service role key and therefore should be run
  locally or in a safe environment (never commit the service role key).
*/

require("dotenv").config();
const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SERVICE_ROLE || process.env.SUPABASE_KEY;

if (!SUPABASE_URL || !SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables.");
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SERVICE_ROLE_KEY);

const SAMPLE_USERS = [
  { username: "alice", full_name: "Alice A.", profile_image: "https://i.pravatar.cc/150?img=1" },
  { username: "bob", full_name: "Bob B.", profile_image: "https://i.pravatar.cc/150?img=2" },
  { username: "charlie", full_name: "Charlie C.", profile_image: "https://i.pravatar.cc/150?img=3" },
];

const SAMPLE_POSTS = [
  { image_url: "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=1200&q=80&auto=format&fit=crop", caption: "Sunset vibes #nature" },
  { image_url: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&q=80&auto=format&fit=crop", caption: "Morning coffee" },
];

async function seed() {
  try {
    console.log("Upserting sample users...");
    const { error: usersErr } = await supabase.from("users").upsert(SAMPLE_USERS, { onConflict: "username" });
    if (usersErr) throw usersErr;

    const { data: users } = await supabase.from("users").select("id, username").in("username", SAMPLE_USERS.map((u) => u.username));
    const idByUsername = {};
    users.forEach((u) => (idByUsername[u.username] = u.id));

    console.log("Inserting sample posts...");
    const postsToInsert = SAMPLE_POSTS.map((p, i) => ({ user_id: idByUsername[SAMPLE_USERS[i % SAMPLE_USERS.length].username], image_url: p.image_url, caption: p.caption }));
    const { error: postsErr } = await supabase.from("posts").insert(postsToInsert);
    if (postsErr) throw postsErr;

    // create some sample follows/likes/comments
    const { data: createdPosts } = await supabase.from("posts").select("id, user_id").order("created_at", { ascending: true }).limit(10);

    if (createdPosts && createdPosts.length) {
      const firstPostId = createdPosts[0].id;
      const bobId = idByUsername["bob"];
      const aliceId = idByUsername["alice"];

      console.log("Creating sample likes and comments...");
      await supabase.from("likes").insert([{ user_id: bobId, post_id: firstPostId }]);
      await supabase.from("comments").insert([{ user_id: aliceId, post_id: firstPostId, comment: "Lovely!" }]);

      console.log("Creating sample follows...");
      await supabase.from("follows").insert([{ follower_id: bobId, following_id: aliceId }]);
    }

    console.log("Seeding complete.");
    process.exit(0);
  } catch (err) {
    console.error("Seeding failed:", err);
    process.exit(1);
  }
}

seed();
