import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { PostForm } from "./PostForm";
import { ModBar, DeletePostButton, EditPostButton } from "./ModControls";
import { WatchButton } from "@/components/WatchButton";
import { ReactionBar } from "@/components/ReactionBar";
import { Markdown } from "@/components/Markdown";

const PAGE_SIZE = 25;

export default async function ThreadPage({
  params,
  searchParams,
}: {
  params: { slug: string };
  searchParams: { page?: string };
}) {
  const page = Math.max(1, parseInt(searchParams.page ?? "1", 10) || 1);

  const [thread, session] = await Promise.all([
    db.thread.findUnique({
      where: { slug: params.slug },
      include: {
        author: true,
        category: true,
        _count: { select: { posts: true } },
      },
    }),
    getServerSession(authOptions),
  ]);

  if (!thread) notFound();

  const totalPosts = thread._count.posts;
  const totalPages = Math.max(1, Math.ceil(totalPosts / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const posts = await db.post.findMany({
    where: { threadId: thread.id },
    orderBy: { createdAt: "asc" },
    skip: (currentPage - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    include: {
      author: true,
      reactions: true,
    },
  });

  const user = session?.user as { id?: string; role?: string } | undefined;
  const isMod = user?.role === "mod" || user?.role === "admin";
  const currentUserId = user?.id;

  if (currentUserId) {
    await db.threadWatch.updateMany({
      where: { userId: currentUserId, threadId: thread.id },
      data: { lastRead: new Date() },
    });
  }

  return (
    <div className="space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <Link
            href="/forum"
            className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
          >
            ← Back to forum
          </Link>
          <span className="text-[10px] uppercase tracking-wider border border-neutral-800 px-1.5 py-0.5 text-neutral-400">
            {thread.category.name}
          </span>
        </div>

        <div className="p-4 space-y-2">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
            <div className="flex items-start gap-3 flex-wrap">
              <h1 className="text-lg sm:text-xl font-black uppercase tracking-wide break-words">
                {thread.pinned && (
                  <span className="text-neutral-400 mr-1.5">📌</span>
                )}
                {thread.title}
              </h1>
              <WatchButton threadId={thread.id} />
            </div>
            {isMod && (
              <ModBar
                threadId={thread.id}
                pinned={thread.pinned}
                locked={thread.locked}
              />
            )}
          </div>

          <p className="text-[11px] text-neutral-400">
            by{" "}
            <Link
              href={`/user/${thread.author.username}`}
              className="text-white underline"
            >
              {thread.author.username}
            </Link>{" "}
            in {thread.category.name}
            {thread.locked && " · LOCKED"}
            {" · "}
            {totalPosts} {totalPosts === 1 ? "reply" : "replies"}
          </p>
        </div>
      </div>

      <div className="space-y-3">
        {posts.map((p) => {
          const up = p.reactions.filter((r) => r.value === 1).length;
          const down = p.reactions.filter((r) => r.value === -1).length;
          const my =
            p.reactions.find((r) => r.userId === currentUserId)?.value ?? 0;

          return (
            <div
              key={p.id}
              className="border border-neutral-800 bg-neutral-950 grid grid-cols-1 sm:grid-cols-12"
            >
              <div className="sm:col-span-3 border-b sm:border-b-0 sm:border-r border-neutral-800 bg-neutral-900/60 p-3 flex sm:flex-col justify-between sm:justify-start gap-2">
                <Link
                  href={`/user/${p.author.username}`}
                  className="flex items-center gap-2"
                >
                  <span className="w-6 h-6 rounded-full border border-neutral-700 bg-neutral-950 overflow-hidden flex items-center justify-center shrink-0">
                    {p.author.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.author.avatarUrl}
                        alt={p.author.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-[10px] font-black uppercase text-neutral-400">
                        {p.author.username[0]}
                      </span>
                    )}
                  </span>
                  <span className="text-xs font-bold uppercase tracking-wider text-white hover:underline truncate">
                    {p.author.username}
                  </span>
                </Link>
                <span className="text-[10px] text-neutral-500">
                  {new Date(p.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="sm:col-span-9 p-3">
                <div className="flex justify-end gap-3 mb-2">
                  {p.editedAt && (
                    <span className="text-[10px] text-neutral-500 uppercase">
                      edited
                    </span>
                  )}
                  {currentUserId === p.authorId && (
                    <EditPostButton postId={p.id} initialBody={p.body} />
                  )}
                  {isMod && <DeletePostButton postId={p.id} />}
                </div>
                <Markdown
                  text={p.body}
                  className="text-xs sm:text-sm text-neutral-200 leading-relaxed break-words"
                />
                <div className="mt-3 pt-2 border-t border-neutral-900 flex justify-end">
                  <ReactionBar
                    postId={p.id}
                    initialUp={up}
                    initialDown={down}
                    initialMy={my}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 text-xs">
          {currentPage > 1 && (
            <Link
              href={`/forum/${thread.slug}?page=${currentPage - 1}`}
              className="px-2.5 py-1 border border-neutral-800 bg-neutral-950 hover:border-neutral-600 uppercase tracking-wider text-[10px]"
            >
              ← Prev
            </Link>
          )}
          <span className="text-neutral-400 px-2 text-[11px]">
            Page {currentPage} of {totalPages}
          </span>
          {currentPage < totalPages && (
            <Link
              href={`/forum/${thread.slug}?page=${currentPage + 1}`}
              className="px-2.5 py-1 border border-neutral-800 bg-neutral-950 hover:border-neutral-600 uppercase tracking-wider text-[10px]"
            >
              Next →
            </Link>
          )}
        </div>
      )}

      {thread.locked ? (
        <div className="border border-neutral-800 bg-neutral-950 p-3 text-xs text-neutral-400 uppercase tracking-wider">
          This thread is locked.
        </div>
      ) : (
        <div className="border border-neutral-800 bg-neutral-950">
          <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              » Reply
            </span>
          </div>
          <div className="p-3">
            <PostForm threadId={thread.id} />
          </div>
        </div>
      )}
    </div>
  );
}