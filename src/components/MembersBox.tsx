"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stats = {
  members: number;
  onlineMembers: number;
  activeToday: number;
  recentUsers: {
    username: string;
    avatarUrl: string | null;
    lastSeen: string;
    role: string;
  }[];
};

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const min = Math.floor(diff / 60000);
  if (min < 1) return "now";
  if (min < 60) return `${min}m ago`;
  const hr = Math.floor(min / 60);
  if (hr < 24) return `${hr}h ago`;
  const days = Math.floor(hr / 24);
  return `${days}d ago`;
}

export function MembersBox() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    async function load() {
      const res = await fetch("/api/stats");
      if (res.ok) setStats(await res.json());
    }
    load();
    const t = setInterval(load, 30000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="border border-neutral-800 bg-neutral-950">
      <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
        <span className="text-xs font-bold uppercase tracking-wider text-white">
          Members
        </span>
        <Link
          href="/members"
          className="text-[10px] text-neutral-400 hover:text-white uppercase tracking-wider"
        >
          View all
        </Link>
      </div>

      <div className="p-3 text-xs space-y-1.5 text-neutral-400 border-b border-neutral-900">
        <div className="flex justify-between">
          <span>Total</span>
          <span className="text-white font-semibold">
            {stats?.members ?? 0}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Online now</span>
          <span className="text-white font-semibold">
            {stats?.onlineMembers ?? 0}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Active 24h</span>
          <span className="text-white font-semibold">
            {stats?.activeToday ?? 0}
          </span>
        </div>
      </div>

      <div className="divide-y divide-neutral-900">
        {stats?.recentUsers?.map((u) => (
          <Link
            key={u.username}
            href={`/user/${u.username}`}
            className="flex items-center justify-between p-2.5 hover:bg-neutral-900/60 transition"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-5 h-5 rounded-full border border-neutral-700 bg-black overflow-hidden flex items-center justify-center shrink-0">
                {u.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={u.avatarUrl}
                    alt={u.username}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-[9px] font-black uppercase text-neutral-400">
                    {u.username[0]}
                  </span>
                )}
              </span>
              <span className="text-xs text-neutral-200 truncate">
                {u.username}
              </span>
            </div>
            <span className="text-[10px] text-neutral-500 shrink-0 ml-2">
              {timeAgo(u.lastSeen)}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}