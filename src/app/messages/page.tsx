"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Conversation = {
  username: string;
  avatarUrl: string | null;
  lastMessage: string;
  lastAt: string;
  unread: number;
};

export default function MessagesInboxPage() {
  const [items, setItems] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const res = await fetch("/api/messages");
    if (res.ok) setItems(await res.json());
    setLoading(false);
  }

  useEffect(() => {
    load();
    const t = setInterval(load, 10000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Private Messages
          </span>
          <Link
            href="/members"
            className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
          >
            Find members
          </Link>
        </div>

        <div className="divide-y divide-neutral-900">
          {loading ? (
            <p className="p-4 text-xs text-neutral-500">Loading...</p>
          ) : items.length === 0 ? (
            <p className="p-4 text-xs text-neutral-500">
              No messages yet. Open a member profile and click Message.
            </p>
          ) : (
            items.map((c) => (
              <Link
                key={c.username}
                href={`/messages/${c.username}`}
                className="flex items-center justify-between p-3 hover:bg-neutral-900/60 transition gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-8 h-8 rounded-full border border-neutral-700 bg-black overflow-hidden flex items-center justify-center shrink-0">
                    {c.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={c.avatarUrl}
                        alt={c.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-black uppercase text-neutral-400">
                        {c.username[0]}
                      </span>
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-white flex items-center gap-2">
                      {c.username}
                      {c.unread > 0 && (
                        <span className="text-[10px] bg-white text-black px-1.5 py-0.5 font-bold">
                          {c.unread}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-neutral-400 truncate mt-0.5">
                      {c.lastMessage}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-neutral-500 shrink-0">
                  {new Date(c.lastAt).toLocaleDateString()}
                </span>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}