"use client";

import { useState } from "react";
import { CreatePostForm } from "@/components/create-post-form";
import { MiniFeed } from "@/components/mini-feed";
import SeedSample from "@/components/seed-sample";

export default function HomeFeed() {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleCreated = () => {
    // bump key to trigger MiniFeed to refetch
    setRefreshKey((k) => k + 1);
  };

  return (
    <div className="w-full max-w-5xl p-5">
      <div className="mb-6">
        <CreatePostForm onCreated={handleCreated} />
      </div>
      <SeedSample onSeeded={handleCreated} />
      <MiniFeed refreshKey={refreshKey} />
    </div>
  );
}
