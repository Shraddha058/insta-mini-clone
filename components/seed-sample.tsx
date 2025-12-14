"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

const SAMPLE_USERS = [
  { username: "alice", full_name: "Alice A.", profile_image: "https://i.pravatar.cc/150?img=1" },
  { username: "bob", full_name: "Bob B.", profile_image: "https://i.pravatar.cc/150?img=2" },
  { username: "charlie", full_name: "Charlie C.", profile_image: "https://i.pravatar.cc/150?img=3" },
];

const SAMPLE_POSTS = [
  {
    image_url:
      "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=1200&q=80&auto=format&fit=crop",
    caption: "Sunset vibes #nature",
  },
  {
    image_url:
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&q=80&auto=format&fit=crop",
    caption: "Morning coffee",
  },
];

export default function SeedSample({ onSeeded }: { onSeeded?: () => void }) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const seed = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const supabase = createClient();

      // Upsert users by username (let DB generate UUIDs)
      const usersToUpsert = SAMPLE_USERS.map((u) => ({
        username: u.username,
        full_name: u.full_name,
        profile_image: u.profile_image,
      }));

      const { error: usersErr } = await supabase.from("users").upsert(usersToUpsert, { onConflict: "username" });
      if (usersErr) throw usersErr;

      // Fetch the users so we have their ids
      const { data: insertedUsers, error: fetchErr } = await supabase
        .from("users")
        .select("id, username")
        .in("username", SAMPLE_USERS.map((u) => u.username));
      if (fetchErr) throw fetchErr;

      const idByUsername: Record<string, string> = {};
      (insertedUsers || []).forEach((u: any) => (idByUsername[u.username] = u.id));

      // Insert sample posts (attach to created users round-robin)
      const postsToInsert = SAMPLE_POSTS.map((p, idx) => ({
        user_id: idByUsername[SAMPLE_USERS[idx % SAMPLE_USERS.length].username],
        image_url: p.image_url,
        caption: p.caption,
      }));

      const { error: postsErr } = await supabase.from("posts").insert(postsToInsert);
      if (postsErr) throw postsErr;

      setMessage("Seeded sample users and posts successfully.");
      onSeeded?.();
    } catch (e: any) {
      console.error("seed error", e);
      setMessage(`Seed failed: ${e?.message ?? String(e)}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mb-4">
      <button
        onClick={seed}
        disabled={loading}
        className="px-3 py-1 bg-green-600 text-white rounded"
      >
        {loading ? "Seeding..." : "Seed sample posts/users"}
      </button>
      {message && <div className="text-sm mt-2">{message}</div>}
    </div>
  );
}
