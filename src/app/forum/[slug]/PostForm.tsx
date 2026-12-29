"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function PostForm({ threadId }: { threadId: string }) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ threadId, body }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Could not post reply");
      return;
    }

    setBody("");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder="Write a reply... (supports **bold**, *italic*, `code`, > quote, @mention)"
        rows={4}
        className="w-full p-3 text-xs sm:text-sm rounded-sm bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white placeholder:text-neutral-600 transition"
        required
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
      <div className="flex justify-between items-center">
        <span className="text-[10px] text-neutral-500 uppercase tracking-wider">
          Markdown supported
        </span>
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50 transition"
        >
          {loading ? "Posting..." : "Post reply"}
        </button>
      </div>
    </form>
  );
}