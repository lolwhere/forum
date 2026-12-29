"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function ModBar({
  threadId,
  pinned,
  locked,
}: {
  threadId: string;
  pinned: boolean;
  locked: boolean;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function patch(data: { pinned?: boolean; locked?: boolean }) {
    setBusy(true);
    await fetch(`/api/threads/${threadId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    setBusy(false);
    router.refresh();
  }

  async function del() {
    if (!confirm("Delete this thread?")) return;
    setBusy(true);
    await fetch(`/api/threads/${threadId}`, { method: "DELETE" });
    router.push("/");
  }

  return (
    <div className="flex gap-2 text-xs shrink-0">
      <button
        onClick={() => patch({ pinned: !pinned })}
        disabled={busy}
        className="px-2 py-1 rounded bg-neutral-700 hover:bg-neutral-600"
      >
        {pinned ? "Unpin" : "Pin"}
      </button>
      <button
        onClick={() => patch({ locked: !locked })}
        disabled={busy}
        className="px-2 py-1 rounded bg-neutral-700 hover:bg-neutral-600"
      >
        {locked ? "Unlock" : "Lock"}
      </button>
      <button
        onClick={del}
        disabled={busy}
        className="px-2 py-1 rounded bg-red-700 hover:bg-red-600"
      >
        Delete
      </button>
    </div>
  );
}

export function DeletePostButton({ postId }: { postId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function del() {
    if (!confirm("Delete this reply?")) return;
    setBusy(true);
    await fetch(`/api/posts/${postId}`, { method: "DELETE" });
    setBusy(false);
    router.refresh();
  }

  return (
    <button
      onClick={del}
      disabled={busy}
      className="text-xs text-red-400 hover:underline"
    >
      delete
    </button>
  );
}

export function EditPostButton({
  postId,
  initialBody,
}: {
  postId: string;
  initialBody: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [body, setBody] = useState(initialBody);
  const [busy, setBusy] = useState(false);

  async function save() {
    setBusy(true);
    await fetch(`/api/posts/${postId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body }),
    });
    setBusy(false);
    setEditing(false);
    router.refresh();
  }

  if (!editing) {
    return (
      <button
        onClick={() => setEditing(true)}
        className="text-xs text-neutral-400 hover:text-white hover:underline"
      >
        edit
      </button>
    );
  }

  return (
    <div className="w-full mt-2 space-y-2">
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={4}
        className="w-full p-2 rounded bg-neutral-700 border border-neutral-600 text-white text-sm"
      />
      <div className="flex gap-2">
        <button
          onClick={save}
          disabled={busy}
          className="px-3 py-1 rounded bg-blue-600 hover:bg-blue-500 text-xs"
        >
          {busy ? "Saving..." : "Save"}
        </button>
        <button
          onClick={() => {
            setBody(initialBody);
            setEditing(false);
          }}
          className="px-3 py-1 rounded bg-neutral-700 hover:bg-neutral-600 text-xs"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}