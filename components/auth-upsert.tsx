"use client";

import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

// Listens for auth changes and upserts a row into `users` table so
// the public `users` table stays in sync with Supabase Auth users.
export default function AuthUpsert() {
  useEffect(() => {
    const supabase = createClient();
    const { data: subscription } = supabase.auth.onAuthStateChange(async (_event, session) => {
      try {
        const user = session?.user;
        if (!user) return;

        // derive a sensible username if none provided
        const email = user.email || "";
        const derivedUsername = email.split("@")[0];

        await supabase.from("users").upsert(
          {
            id: user.id,
            username: (user.user_metadata as any)?.username || derivedUsername,
            full_name: (user.user_metadata as any)?.full_name || null,
            profile_image: (user.user_metadata as any)?.avatar_url || null,
          },
          { onConflict: "id" },
        );
      } catch (e) {
        // non fatal - log for debugging
        // eslint-disable-next-line no-console
        console.error("upsert user error", e);
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  return null;
}
