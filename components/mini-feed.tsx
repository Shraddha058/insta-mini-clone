"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";

type Comment = { id: string; user_id: string; post_id: string; comment: string; created_at: string; username?: string };
type Post = { id: string; user_id: string; image_url: string; caption?: string; created_at: string; author?: any; likesCount?: number; likedByYou?: boolean; comments?: Comment[] };

const SAMPLE_POSTS: Post[] = [
  {
    id: "sample-1",
    user_id: "user-1",
    image_url: "https://images.unsplash.com/photo-1503023345310-bd7c1de61c7d?w=1200&q=80&auto=format&fit=crop",
    caption: "Sunset vibes #nature",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    author: { id: "user-1", username: "alice", profile_image: "https://i.pravatar.cc/150?img=1" },
    likesCount: 3,
    likedByYou: false,
    comments: [
      { id: "c1", user_id: "user-2", post_id: "sample-1", comment: "Beautiful!", created_at: new Date().toISOString(), username: "bob" },
    ],
  },
  {
    id: "sample-2",
    user_id: "user-3",
    image_url: "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?w=1200&q=80&auto=format&fit=crop",
    caption: "Morning coffee",
    created_at: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    author: { id: "user-3", username: "charlie", profile_image: "https://i.pravatar.cc/150?img=3" },
    likesCount: 5,
    likedByYou: false,
    comments: [],
  },
];

export function MiniFeed({ refreshKey }: { refreshKey?: number }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchFeed = useCallback(async () => {
    console.debug("MiniFeed: fetchFeed called");
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      if (!currentUser) {
        // show sample posts for unauthenticated users
        setPosts(SAMPLE_POSTS);
        return;
      }

      // fetch list of users the current user is following
      const { data: followingRows } = await supabase.from("follows").select("following_id").eq("follower_id", currentUser.id);
      const followingIds = (followingRows || []).map((r: any) => r.following_id);
      const ids = [currentUser.id, ...followingIds];

      console.debug("MiniFeed: fetching posts for user ids", ids);

      // fetch ALL posts (no filtering by follows for now - simplify to unblock)
      const { data: postsData, error: postsError } = await supabase
        .from("posts")
        .select("*")
        .order("created_at", { ascending: false });

      console.debug("MiniFeed: posts query result", { postsData, postsError, count: postsData?.length });

      if (postsError) {
        console.error("MiniFeed: postsError", postsError);
        throw postsError;
      }
      if (!postsData) {
        console.warn("MiniFeed: postsData is null");
        setPosts(SAMPLE_POSTS);
        return;
      }

      console.debug("MiniFeed: got", postsData.length, "posts");

      // For now, just use posts as-is with minimal enrichment
      const enriched = postsData.map((p: any) => ({
        ...p,
        author: { id: p.user_id, username: "loading...", profile_image: null },
        likesCount: 0,
        likedByYou: false,
        comments: [],
      } as Post));

      if (!enriched || enriched.length === 0) {
        console.warn("MiniFeed: no posts after enrichment, showing samples");
        setPosts(SAMPLE_POSTS);
      } else {
        console.debug("MiniFeed: setting", enriched.length, "posts");
        setPosts(enriched);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchFeed();
    // re-fetch when refreshKey changes (e.g., after creating a post)
  }, [refreshKey]);

  const toggleLike = async (postId: string, liked: boolean) => {
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      if (!currentUser) return;
      if (liked) {
        // unlike
        await supabase.from("likes").delete().match({ post_id: postId, user_id: currentUser.id });
      } else {
        await supabase.from("likes").insert([{ post_id: postId, user_id: currentUser.id }]);
      }
      fetchFeed();
    } catch (e) {
      console.error(e);
    }
  };

  const addComment = async (postId: string, text: string) => {
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      if (!currentUser) return;
      await supabase.from("comments").insert([{ post_id: postId, user_id: currentUser.id, comment: text }]);
      fetchFeed();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <button 
        onClick={() => {
          console.debug("Refresh button clicked");
          fetchFeed();
        }}
        className="px-3 py-1 bg-gray-200 rounded text-sm"
      >
        Refresh Feed
      </button>
      {loading && <div>Loading feed...</div>}
      {posts.map((p) => (
        <article key={p.id} className="border rounded p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="font-semibold">
              <a href={`/profile/${p.author?.username}`}>{p.author?.username || "unknown"}</a>
            </div>
            <div className="text-xs text-muted-foreground">{new Date(p.created_at).toLocaleString()}</div>
          </div>
          <a href={`/post/${p.id}`}>
            <img src={p.image_url} alt={p.caption || "post"} className="w-full max-h-96 object-cover rounded" />
          </a>
          <p className="mt-2">{p.caption}</p>
          <div className="flex items-center gap-4 mt-2">
            <button onClick={() => toggleLike(p.id, !!p.likedByYou)} className="text-sm">
              {p.likedByYou ? "Unlike" : "Like"} ({p.likesCount})
            </button>
            <div className="text-sm">Comments: {p.comments?.length || 0}</div>
          </div>
          <div className="mt-3">
            <CommentBox postId={p.id} onAdd={addComment} />
            <div className="mt-2 text-sm">
              {p.comments?.map((c: Comment) => (
                <div key={c.id} className="border-t pt-2">
                  <span className="font-semibold">{c.username}</span>: {c.comment}
                </div>
              ))}
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

function CommentBox({ postId, onAdd }: { postId: string; onAdd: (postId: string, text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(postId, text.trim());
        setText("");
      }}
      className="flex gap-2"
    >
      <input className="flex-1 border p-1 rounded" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment" />
      <button className="px-3 py-1 bg-gray-800 text-white rounded">Send</button>
    </form>
  );
}
