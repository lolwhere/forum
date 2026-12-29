"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";

export function Nav() {
  const { data: session, status } = useSession();
  const [unread, setUnread] = useState(0);
  const [unreadMsgs, setUnreadMsgs] = useState(0);

  useEffect(() => {
    if (!session?.user) {
      setUnread(0);
      setUnreadMsgs(0);
      return;
    }
    async function check() {
      const res = await fetch("/api/unread");
      if (res.ok) {
        const data = await res.json();
        setUnread(data.count ?? 0);
        setUnreadMsgs(data.messages ?? 0);
      }
    }
    check();
    const t = setInterval(check, 10000);
    return () => clearInterval(t);
  }, [session]);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isMod = role === "mod" || role === "admin";
  const avatarUrl = (session?.user as { avatarUrl?: string | null } | undefined)
    ?.avatarUrl;

  return (
    <header className="border-b border-neutral-800 bg-black/90 backdrop-blur sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-3 sm:px-5">
        <nav className="flex items-center justify-between py-2 text-xs font-semibold uppercase tracking-wider gap-2 overflow-x-auto">
          <div className="flex items-center gap-4 sm:gap-5 shrink-0">
            <Link
              href="/"
              className="text-neutral-200 hover:text-white transition"
            >
              Home
            </Link>
            <Link
              href="/forum"
              className="text-neutral-400 hover:text-white transition flex items-center gap-1.5"
            >
              Forum
              {unread > 0 && (
                <span className="inline-block min-w-[16px] text-center text-[10px] bg-white text-black px-1 py-0.5 leading-none font-bold">
                  {unread}
                </span>
              )}
            </Link>
            {session?.user && (
              <Link
                href="/messages"
                className="text-neutral-400 hover:text-white transition flex items-center gap-1.5"
              >
                Messages
                {unreadMsgs > 0 && (
                  <span className="inline-block min-w-[16px] text-center text-[10px] bg-white text-black px-1 py-0.5 leading-none font-bold">
                    {unreadMsgs}
                  </span>
                )}
              </Link>
            )}
            <Link
              href="/archive"
              className="text-neutral-400 hover:text-white transition"
            >
              Archive
            </Link>
            {isMod && (
              <Link
                href="/admin/categories"
                className="text-neutral-400 hover:text-white transition"
              >
                Categories
              </Link>
            )}
            {role === "admin" && (
              <Link
                href="/admin/users"
                className="text-neutral-400 hover:text-white transition"
              >
                Users
              </Link>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {status === "loading" ? (
              <span className="text-neutral-500">...</span>
            ) : session?.user ? (
              <>
                <Link
                  href={`/user/${session.user.name}`}
                  className="flex items-center gap-2 text-neutral-300 hover:text-white transition"
                >
                  <span className="w-6 h-6 rounded-full border border-neutral-700 bg-neutral-900 overflow-hidden flex items-center justify-center shrink-0">
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={avatarUrl}
                        alt="avatar"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-black uppercase text-neutral-400">
                        {session.user.name?.[0] ?? "?"}
                      </span>
                    )}
                  </span>
                  <span>{session.user.name}</span>
                </Link>
                <button
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-neutral-400 hover:text-white transition"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="text-neutral-300 hover:text-white transition"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="px-2.5 py-1 bg-white text-black hover:bg-neutral-300 transition font-bold"
                >
                  Sign up
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="border-t border-neutral-900 py-6 sm:py-8 text-center">
          <Link href="/" className="inline-block">
            <span className="text-2xl sm:text-4xl font-black tracking-[0.25em] text-white uppercase border border-neutral-700 px-6 py-2 bg-neutral-950">
              HAWPA FORUM
            </span>
          </Link>
        </div>
      </div>
    </header>
  );
}