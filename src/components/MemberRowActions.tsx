"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function MemberRowActions({
  userId,
  username,
  banned,
}: {
  userId: string;
  username: string;
  banned: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function toggleBan() {
    const next = !banned;
    const msg = next
      ? `Ban ${username}? They won't be able to log in or post.`
      : `Unban ${username}?`;
    if (!confirm(msg)) return;

    setBusy(true);
    const res = await fetch(`/api/members/${userId}/ban`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ banned: next }),
    });
    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      alert(data.error ?? "Failed to update ban");
      return;
    }
    router.refresh();
  }

  async function remove() {
    if (!confirm(`Remove ${username} permanently? Their posts stay.`)) return;
    setBusy(true);
    const res = await fetch(`/api/members/${userId}`, { method: "DELETE" });
    const data = await res.json();
    setBusy(false);
    if (!res.ok) {
      alert(data.error ?? "Failed to remove member");
      return;
    }
    router.refresh();
  }

  return (
    <span className="flex items-center gap-2">
      <button
        onClick={toggleBan}
        disabled={busy}
        className="text-[10px] uppercase tracking-wider text-yellow-400 hover:text-yellow-300 underline disabled:opacity-50"
      >
        {busy ? "..." : banned ? "unban" : "ban"}
      </button>
      <button
        onClick={remove}
        disabled={busy}
        className="text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 underline disabled:opacity-50"
      >
        {busy ? "..." : "remove"}
      </button>
    </span>
  );
}