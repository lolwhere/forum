"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";

export function WatchButton({ threadId }: { threadId: string }) {
  const { data: session } = useSession();
  const [watching, setWatching] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!session?.user) return;
    fetch(`/api/threads/${threadId}/watch`)
      .then((r) => r.json())
      .then((d) => setWatching(Boolean(d.watching)));
  }, [threadId, session]);

  async function toggle() {
    setLoading(true);
    const res = await fetch(`/api/threads/${threadId}/watch`, {
      method: "POST",
    });
    if (res.ok) {
      const data = await res.json();
      setWatching(Boolean(data.watching));
    }
    setLoading(false);
  }

  if (!session?.user) return null;

  return (
    <button
      onClick={toggle}
      disabled={loading}
      className={`px-2 py-1 text-[10px] font-bold uppercase tracking-wider border transition ${
        watching
          ? "bg-white text-black border-white hover:bg-neutral-300"
          : "bg-black text-neutral-300 border-neutral-700 hover:border-neutral-400"
      }`}
    >
      {watching ? "★ Watching" : "☆ Watch"}
    </button>
  );
}