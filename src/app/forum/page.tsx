export const dynamic = "force-dynamic";

import Link from "next/link";
import { db } from "@/lib/db";

export default async function ForumPage() {
  const threads = await db.thread.findMany({
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
    include: {
      author: true,
      category: true,
      _count: { select: { posts: true } },
    },
  });

  return (
    <div className="space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Forum Index
          </span>
          <Link
            href="/"
            className="text-[10px] text-neutral-400 hover:text-white uppercase tracking-wider"
          >
            + New thread
          </Link>
        </div>

        <div className="divide-y divide-neutral-900">
          {threads.length === 0 ? (
            <p className="p-4 text-xs text-neutral-500">
              No threads yet. Create one from the home page.
            </p>
          ) : (
            threads.map((t) => (
              <Link
                key={t.id}
                href={`/forum/${t.slug}`}
                className="block p-3 hover:bg-neutral-900/60 transition"
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-neutral-100 truncate">
                      {t.pinned && "📌 "}
                      {t.title}
                    </div>
                    <div className="text-[10px] text-neutral-500 mt-1">
                      by {t.author.username} in {t.category.name}
                    </div>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider border border-neutral-800 px-1.5 py-0.5 text-neutral-400 shrink-0">
                    {t._count.posts}{" "}
                    {t._count.posts === 1 ? "reply" : "replies"}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  );
}