"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function PostDetail({ postId }: { postId: string }) {
  const [post, setPost] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  const fetchPost = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: p } = await supabase.from("posts").select("*, users:user_id(id, username, profile_image)").eq("id", postId).single();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      setCurrentUserId(currentUser?.id ?? null);
      if (!p) return;
      const { data: likes } = await supabase.from("likes").select("id, user_id").eq("post_id", postId);
      const { data: comments } = await supabase.from("comments").select("id, user_id, comment, created_at").eq("post_id", postId).order("created_at", { ascending: true });

      const commentsWithUser = await Promise.all(
        (comments || []).map(async (c: any) => {
          const { data: u } = await supabase.from("users").select("id, username").eq("id", c.user_id).single();
          return { ...c, username: u?.username || "unknown" };
        }),
      );

      setPost({ ...p, likes: likes || [], comments: commentsWithUser });
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const toggleLike = async () => {
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      if (!currentUser) return;
      const liked = (post.likes || []).some((l: any) => l.user_id === currentUser.id);
      if (liked) {
        await supabase.from("likes").delete().match({ post_id: postId, user_id: currentUser.id });
      } else {
        await supabase.from("likes").insert([{ post_id: postId, user_id: currentUser.id }]);
      }
      await fetchPost();
    } catch (e) {
      console.error(e);
    }
  };

  const addComment = async (text: string) => {
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      if (!currentUser) return;
      await supabase.from("comments").insert([{ post_id: postId, user_id: currentUser.id, comment: text }]);
      await fetchPost();
    } catch (e) {
      console.error(e);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (!post) return <div>Post not found</div>;

  const likedByYou = (post.likes || []).some((l: any) => l.user_id === (currentUserId ?? ""));

  return (
    <div className="max-w-3xl mx-auto">
      <div className="bg-white rounded shadow p-4">
        <div className="flex items-center gap-3 mb-4">
          <img src={post.users?.profile_image || "/avatar.png"} className="w-10 h-10 rounded-full" />
          <div>
            <div className="font-bold">{post.users?.username}</div>
            <div className="text-xs text-muted-foreground">{new Date(post.created_at).toLocaleString()}</div>
          </div>
        </div>
        <img src={post.image_url} className="w-full object-cover rounded mb-3" alt={post.caption} />
        <p className="mb-3">{post.caption}</p>
        <div className="flex gap-4 items-center">
          <button onClick={toggleLike} className="px-3 py-1 bg-gray-200 rounded">{likedByYou ? "Unlike" : "Like"} ({post.likes?.length || 0})</button>
        </div>

        <div className="mt-4">
          <h3 className="font-bold mb-2">Comments</h3>
          <CommentBox onAdd={addComment} />
          <div className="mt-2">
            {(post.comments || []).map((c: any) => (
              <div key={c.id} className="border-t pt-2">
                <span className="font-semibold">{c.username}</span>: {c.comment}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CommentBox({ onAdd }: { onAdd: (text: string) => void }) {
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim());
        setText("");
      }}
      className="flex gap-2"
    >
      <input className="flex-1 border p-1 rounded" value={text} onChange={(e) => setText(e.target.value)} placeholder="Add a comment" />
      <button className="px-3 py-1 bg-gray-800 text-white rounded">Send</button>
    </form>
  );
}
