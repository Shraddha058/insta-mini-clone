import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageUrl, caption } = body;

    const supabase = await createClient();
    
    // Get current user from session
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
    }

    // Ensure user exists in public users table (for foreign key constraint)
    const email = user.email || "";
    const derivedUsername = email.split("@")[0];
    
    const { error: upsertError } = await supabase
      .from("users")
      .upsert(
        {
          id: user.id,
          username: (user.user_metadata as any)?.username || derivedUsername,
          full_name: (user.user_metadata as any)?.full_name || null,
          profile_image: (user.user_metadata as any)?.avatar_url || null,
        },
        { onConflict: "id" }
      );
    
    if (upsertError) {
      console.error("POST /api/posts upsert user error:", upsertError);
      // Continue anyway - user might exist
    }

    // Insert post with service role (bypasses RLS)
    const { data, error } = await supabase
      .from("posts")
      .insert([{ user_id: user.id, image_url: imageUrl, caption }])
      .select();

    if (error) {
      console.error("POST /api/posts insert error:", error);
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ data }, { status: 201 });
  } catch (err: unknown) {
    console.error("POST /api/posts catch:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Unknown error" },
      { status: 500 }
    );
  }
}
