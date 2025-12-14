import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import { FollowButton } from "@/components/follow-button";

type Props = {
  params: { username: string };
};

export default async function ProfilePage({ params }: Props) {
  const supabase = await createClient();
  const username = params.username;

  const { data: users } = await supabase.from("users").select("id, username, full_name, bio, profile_image, created_at").eq("username", username).limit(1).single();
  if (!users) return <div>User not found</div>;

  const { data: posts } = await supabase.from("posts").select("id, image_url, caption, created_at").eq("user_id", users.id).order("created_at", { ascending: false });

  const { count: followers } = await supabase.from("follows").select("id", { count: "exact" }).eq("following_id", users.id);
  const { count: following } = await supabase.from("follows").select("id", { count: "exact" }).eq("follower_id", users.id);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <img src={users.profile_image || "/avatar.png"} className="w-24 h-24 rounded-full object-cover" alt={users.username} />
        <div>
          <h1 className="text-2xl font-bold">{users.username}</h1>
          <p className="text-sm">{users.full_name}</p>
          <p className="text-sm text-muted-foreground">{users.bio}</p>
          <div className="flex gap-4 mt-2 text-sm">
            <div><strong>{followers || 0}</strong> followers</div>
            <div><strong>{following || 0}</strong> following</div>
          </div>
        </div>
        <div className="ml-auto">
          <FollowButton targetUserId={users.id} />
        </div>
      </div>

      <div>
        <h2 className="font-bold text-xl mb-4">Posts</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {posts?.map((p: any) => (
            <Link key={p.id} href={`/post/${p.id}`} className="block">
              <img src={p.image_url} alt={p.caption || "post"} className="w-full h-48 object-cover rounded" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
