"use client";

import { useState } from "react";

export function CreatePostForm({ onCreated }: { onCreated?: () => void }) {
  const [imageUrl, setImageUrl] = useState("");
  const [caption, setCaption] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    let didSucceed = false;
    try {
      if (!imageUrl.trim()) {
        throw new Error("Please provide an image URL.");
      }
      console.debug("CreatePostForm: submit start");
      
      // Call server endpoint instead of direct insert
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageUrl, caption }),
      });

      const result = await response.json();
      console.debug("CreatePostForm: server response", { status: response.status, result });
      
      if (!response.ok) {
        throw new Error(result.error || "Failed to create post");
      }

      console.debug("CreatePostForm: post created successfully", result.data);
      setImageUrl("");
      setCaption("");
      didSucceed = true;
    } catch (err: unknown) {
      console.error("CreatePostForm: submit error", err);
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setIsLoading(false);
      if (didSucceed) onCreated?.();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="flex flex-col gap-2">
        <input
          className="border p-2 rounded"
          placeholder="Image URL (required)"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
        />
        <input
          className="border p-2 rounded"
          placeholder="Caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
        />
        {error && <div className="text-red-500 text-sm">{error}</div>}
        <button type="submit" className="mt-2 px-3 py-2 bg-blue-600 text-white rounded" disabled={isLoading}>
          {isLoading ? "Posting..." : "Create Post"}
        </button>
      </div>
    </form>
  );
}
