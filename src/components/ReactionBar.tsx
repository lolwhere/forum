"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

export function ReactionBar({
  postId,
  initialUp,
  initialDown,
  initialMy,
}: {
  postId: string;
  initialUp: number;
  initialDown: number;
  initialMy: number;
}) {
  const { data: session } = useSession();
  const [up, setUp] = useState(initialUp);
  const [down, setDown] = useState(initialDown);
  const [my, setMy] = useState(initialMy);
  const [busy, setBusy] = useState(false);

  async function react(value: 1 | -1) {
    if (!session?.user || busy) return;
    setBusy(true);
    const res = await fetch(`/api/posts/${postId}/react`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ value }),
    });
    if (res.ok) {
      const data = await res.json();
      setUp(data.up);
      setDown(data.down);
      setMy(data.my);
    }
    setBusy(false);
  }

  return (
    <div className="flex items-center gap-1.5">
      <button
        onClick={() => react(1)}
        disabled={busy || !session?.user}
        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition disabled:opacity-50 ${
          my === 1
            ? "bg-white text-black border-white"
            : "bg-black text-neutral-400 border-neutral-800 hover:border-neutral-600"
        }`}
        title="Upvote"
      >
        +1 {up > 0 ? up : ""}
      </button>
      <button
        onClick={() => react(-1)}
        disabled={busy || !session?.user}
        className={`px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider border transition disabled:opacity-50 ${
          my === -1
            ? "bg-neutral-300 text-black border-neutral-300"
            : "bg-black text-neutral-400 border-neutral-800 hover:border-neutral-600"
        }`}
        title="Downvote"
      >
        -1 {down > 0 ? down : ""}
      </button>
    </div>
  );
}