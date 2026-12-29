"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { Markdown } from "@/components/Markdown";

type Msg = {
  id: string;
  body: string;
  senderId: string;
  receiverId: string;
  createdAt: string;
  sender: { id: string; username: string; avatarUrl: string | null };
};

type OtherUser = {
  id: string;
  username: string;
  avatarUrl: string | null;
  role: string;
};

export default function ChatPage() {
  const params = useParams();
  const username = decodeURIComponent(String(params?.username ?? ""));
  const { data: session } = useSession();
  const myId = (session?.user as { id?: string } | undefined)?.id;

  const [other, setOther] = useState<OtherUser | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  async function load() {
    const res = await fetch(`/api/messages/${encodeURIComponent(username)}`);
    if (res.status === 404) {
      setNotFound(true);
      return;
    }
    if (!res.ok) return;
    const data = await res.json();
    setOther(data.other);
    setMessages(data.messages);
    setTimeout(() => {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 50);
  }

  useEffect(() => {
    if (!username) return;
    load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [username]);

  async function send(e?: React.FormEvent) {
    e?.preventDefault();
    if (!body.trim()) return;
    setError("");
    setLoading(true);

    const res = await fetch(`/api/messages/${encodeURIComponent(username)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: body.trim() }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to send");
      return;
    }

    setBody("");
    await load();
  }

  if (!session?.user) {
    return (
      <div className="max-w-2xl mx-auto border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-400">
        <Link href="/login" className="text-white underline">
          Sign in
        </Link>{" "}
        to view messages.
      </div>
    );
  }

  if (notFound) {
    return (
      <div className="max-w-2xl mx-auto border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-400">
        User not found.{" "}
        <Link href="/messages" className="text-white underline">
          Back to inbox
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="border border-neutral-800 bg-neutral-950 flex flex-col">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <Link
            href="/messages"
            className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
          >
            ← Inbox
          </Link>
          {other && (
            <Link
              href={`/user/${other.username}`}
              className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white hover:underline"
            >
              <span className="w-5 h-5 rounded-full border border-neutral-700 bg-black overflow-hidden flex items-center justify-center">
                {other.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={other.avatarUrl}
                    alt={other.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[9px] uppercase">{other.username[0]}</span>
                )}
              </span>
              {other.username}
            </Link>
          )}
        </div>

        <div className="p-3 space-y-3 h-[55vh] overflow-y-auto">
          {messages.length === 0 ? (
            <p className="text-xs text-neutral-500 text-center pt-6">
              No messages yet. Say hi.
            </p>
          ) : (
            messages.map((m) => {
              const mine = m.senderId === myId;
              return (
                <div
                  key={m.id}
                  className={`flex ${mine ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[80%] border px-3 py-2 text-xs ${
                      mine
                        ? "bg-white text-black border-white"
                        : "bg-neutral-900 text-neutral-200 border-neutral-800"
                    }`}
                  >
                    <Markdown text={m.body} className="break-words" />
                    <div
                      className={`text-[9px] mt-1 ${
                        mine ? "text-neutral-600" : "text-neutral-500"
                      }`}
                    >
                      {new Date(m.createdAt).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={send}
          className="border-t border-neutral-800 p-2 flex gap-2"
        >
          <input
            type="text"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder={`Message ${username}...`}
            maxLength={2000}
            className="flex-1 px-2.5 py-1.5 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white placeholder:text-neutral-600"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
          >
            {loading ? "..." : "Send"}
          </button>
        </form>
        {error && <p className="px-2 pb-2 text-[11px] text-red-400">{error}</p>}
      </div>
    </div>
  );
}