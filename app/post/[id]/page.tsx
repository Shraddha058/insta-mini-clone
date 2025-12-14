"use server";

import dynamic from "next/dynamic";
const PostDetail = dynamic(() => import("@/components/post-detail").then((m) => m.PostDetail), { ssr: false });

type Props = { params: { id: string } };

export default function PostPage({ params }: Props) {
  const { id } = params;
  return (
    <div className="p-6">
      {/* PostDetail is a client component that fetches its own data */}
      {/* @ts-expect-error Server Component can render client component */}
      <PostDetail postId={id} />
    </div>
  );
}
