"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { Markdown } from "@/components/Markdown";

type Shout = {
  id: string;
  body: string;
  createdAt: string;
  author: { username: string; role: string };
  replyTo?: { username: string; body: string } | null;
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const sec = Math.floor(diff / 1000);
  if (sec < 60) return "just now";
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

export function Shoutbox() {
  const { data: session } = useSession();
  const [shouts, setShouts] = useState<Shout[]>([]);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<Shout | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef<HTMLDivElement>(null);
  const stickToBottom = useRef(true);

  async function load(scroll = false) {
    const res = await fetch("/api/shoutbox");
    if (!res.ok) return;
    const data: Shout[] = await res.json();
    setShouts(data);
    if (scroll && listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }

  useEffect(() => {
    load(true);
    const t = setInterval(() => load(false), 5000);
    return () => clearInterval(t);
  }, []);

  function onScroll() {
    const el = listRef.current;
    if (!el) return;
    const nearBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 24;
    stickToBottom.current = nearBottom;
  }

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (!body.trim()) return;
    setError("");
    setLoading(true);

    const payload: Record<string, string> = { body: body.trim() };
    if (replyTo) payload.replyToId = replyTo.id;

    const res = await fetch("/api/shoutbox", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to send");
      return;
    }

    setBody("");
    setReplyTo(null);
    stickToBottom.current = true;
    await load(true);
  }

  async function del(id: string) {
    await fetch(`/api/shoutbox?id=${id}`, { method: "DELETE" });
    load(false);
  }

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isMod = role === "mod" || role === "admin";

  return (
    <div className="border border-neutral-800 bg-neutral-950 flex flex-col">
      <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
        <span className="text-xs font-bold uppercase tracking-wider text-white">
          » Shoutbox
        </span>
        <span className="text-[10px] text-neutral-500 flex items-center gap-1.5">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-neutral-300"></span>
          Live
        </span>
      </div>

      <div
        ref={listRef}
        onScroll={onScroll}
        className="p-3 space-y-2 h-56 overflow-y-auto divide-y divide-neutral-900"
      >
        {shouts.length === 0 ? (
          <p className="text-xs text-neutral-500">No shouts yet.</p>
        ) : (
          shouts.map((s) => (
            <div key={s.id} className="pt-2 first:pt-0 text-xs">
              <div className="flex justify-between items-start gap-2">
                <div className="min-w-0">
                  <button
                    onClick={() => setReplyTo(s)}
                    className={`inline-block font-bold uppercase tracking-wider text-[10px] border px-1.5 py-0.5 mr-1.5 bg-black hover:border-neutral-400 ${
                      s.author.role === "admin" || s.author.role === "mod"
                        ? "border-white text-white"
                        : "border-neutral-700 text-neutral-200"
                    }`}
                    title="Reply to this shout"
                  >
                    {s.author.username}
                  </button>

                  {s.replyTo && (
                    <span className="text-[10px] text-neutral-500 mr-1.5 border-l-2 border-neutral-700 pl-1.5">
                      ↩ {s.replyTo.username}: {s.replyTo.body.slice(0, 40)}
                      {s.replyTo.body.length > 40 ? "..." : ""}
                    </span>
                  )}

                  <Markdown
                    text={s.body}
                    className="inline text-neutral-300 break-words"
                  />
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="text-[10px] text-neutral-600"
                    title={new Date(s.createdAt).toLocaleString()}
                  >
                    {timeAgo(s.createdAt)}
                  </span>
                  {isMod && (
                    <button
                      onClick={() => del(s.id)}
                      className="text-[10px] text-neutral-500 hover:text-red-400"
                      title="Delete"
                    >
                      x
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {session?.user ? (
        <form
          onSubmit={send}
          className="border-t border-neutral-800 p-2 space-y-1.5"
        >
          {replyTo && (
            <div className="flex items-center justify-between text-[10px] text-neutral-400 bg-neutral-900 border border-neutral-800 px-2 py-1">
              <span className="truncate">
                Replying to <b className="text-white">{replyTo.author.username}</b>:{" "}
                {replyTo.body.slice(0, 35)}
                {replyTo.body.length > 35 ? "..." : ""}
              </span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="text-neutral-500 hover:text-white ml-2"
              >
                cancel
              </button>
            </div>
          )}

          <div className="flex gap-2">
            <input
              type="text"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={
                replyTo ? `Reply to ${replyTo.author.username}...` : "Say something..."
              }
              maxLength={280}
              className="flex-1 px-2.5 py-1.5 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white placeholder:text-neutral-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
            >
              {loading ? "..." : "Shout"}
            </button>
          </div>
        </form>
      ) : (
        <div className="border-t border-neutral-800 p-2 text-[11px] text-neutral-500">
          Sign in to post in the shoutbox.
        </div>
      )}
      {error && <p className="px-2 pb-2 text-[11px] text-red-400">{error}</p>}
    </div>
  );
}