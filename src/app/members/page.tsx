import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { MemberRowActions } from "@/components/MemberRowActions";

export default async function MembersPage() {
  const [members, session] = await Promise.all([
    db.user.findMany({
      orderBy: { lastSeen: "desc" },
      select: {
        id: true,
        username: true,
        role: true,
        banned: true,
        avatarUrl: true,
        createdAt: true,
        lastSeen: true,
        _count: { select: { threads: true, posts: true } },
      },
    }),
    getServerSession(authOptions),
  ]);

  const user = session?.user as { id?: string; role?: string } | undefined;
  const isMod = user?.role === "mod" || user?.role === "admin";
  const currentUserId = user?.id;

  const now = Date.now();
  const onlineCutoff = 15 * 60 * 1000;

  return (
    <div className="space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Members ({members.length})
          </span>
          <Link
            href="/"
            className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
          >
            ← Home
          </Link>
        </div>

        <div className="divide-y divide-neutral-900">
          {members.map((u) => {
            const isOnline =
              now - new Date(u.lastSeen).getTime() <= onlineCutoff;
            return (
              <div
                key={u.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between p-3 gap-2 hover:bg-neutral-900/60 transition"
              >
                <Link
                  href={`/user/${u.username}`}
                  className="flex items-center gap-3 min-w-0"
                >
                  <span className="relative w-8 h-8 rounded-full border border-neutral-700 bg-black overflow-hidden flex items-center justify-center shrink-0">
                    {u.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={u.avatarUrl}
                        alt={u.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-xs font-black uppercase text-neutral-400">
                        {u.username[0]}
                      </span>
                    )}
                    {isOnline && !u.banned && (
                      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-green-400 border border-black" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <div className="text-xs font-bold uppercase tracking-wider text-white truncate">
                      {u.username}{" "}
                      <span className="text-[10px] text-neutral-500 font-normal">
                        ({u.role})
                      </span>
                      {u.banned && (
                        <span className="ml-2 text-[10px] text-red-400 font-bold">
                          BANNED
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      Joined {new Date(u.createdAt).toLocaleDateString()} ·{" "}
                      {u._count.threads} threads · {u._count.posts} posts
                    </div>
                  </div>
                </Link>

                <div className="text-[10px] text-neutral-400 sm:text-right shrink-0 flex sm:flex-col items-start sm:items-end gap-1">
                  <div>
                    Last seen:{" "}
                    <span className="text-neutral-200">
                      {new Date(u.lastSeen).toLocaleString()}
                    </span>
                  </div>
                  <div
                    className={
                      u.banned
                        ? "text-red-400"
                        : isOnline
                        ? "text-green-400"
                        : "text-neutral-500"
                    }
                  >
                    {u.banned ? "Banned" : isOnline ? "Online now" : "Offline"}
                  </div>
                  {isMod && currentUserId !== u.id && (
                    <MemberRowActions
                      userId={u.id}
                      username={u.username}
                      banned={u.banned}
                    />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}