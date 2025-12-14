"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function FollowButton({ targetUserId }: { targetUserId: string }) {
  const [isFollowing, setIsFollowing] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const supabase = createClient();
        const { data: sessionData } = await supabase.auth.getSession();
        const currentUser = sessionData?.session?.user ?? null;
        if (!currentUser) {
          if (mounted) setIsFollowing(false);
          return;
        }
        const { data, error } = await supabase
          .from("follows")
          .select("id")
          .eq("follower_id", currentUser.id)
          .eq("following_id", targetUserId)
          .maybeSingle();
        if (mounted) setIsFollowing(!!data);
      } catch (e) {
        console.error(e);
        if (mounted) setIsFollowing(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [targetUserId]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        const u = data?.session?.user ?? null;
        if (mounted) setCurrentUserId(u?.id ?? null);
      } catch (err) {
        // ignore
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const toggle = async () => {
    setLoading(true);
    try {
      const supabase = createClient();
      const { data: sessionData } = await supabase.auth.getSession();
      const currentUser = sessionData?.session?.user ?? null;
      if (!currentUser) return;
      // optimistic UI update
      const prev = isFollowing;
      setIsFollowing(!prev);
      if (prev) {
        const { error } = await supabase.from("follows").delete().match({ follower_id: currentUser.id, following_id: targetUserId });
        if (error) {
          console.error("Failed to unfollow", error);
          setIsFollowing(prev); // rollback
        }
      } else {
        const { error } = await supabase.from("follows").insert([{ follower_id: currentUser.id, following_id: targetUserId }]);
        if (error) {
          console.error("Failed to follow", error);
          setIsFollowing(prev); // rollback
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (isFollowing === null) return <button className="px-3 py-1 rounded bg-gray-200" disabled>...</button>;
  // don't show follow button for own profile
  if (currentUserId && currentUserId === targetUserId) return null;
  // if not authenticated, show a link to login
  if (!currentUserId) {
    return (
      <a href="/auth/login" className="px-3 py-1 rounded bg-blue-600 text-white">
        Follow
      </a>
    );
  }
  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`px-3 py-1 rounded ${isFollowing ? "bg-white border" : "bg-blue-600 text-white"}`}
    >
      {isFollowing ? "Following" : "Follow"}
    </button>
  );
}
