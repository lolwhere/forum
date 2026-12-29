import { notFound } from "next/navigation";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { AvatarUploader } from "@/components/AvatarUploader";

export default async function UserProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const [user, session] = await Promise.all([
    db.user.findUnique({
      where: { username: params.username },
      include: {
        threads: {
          orderBy: { createdAt: "desc" },
          take: 20,
          include: { category: { select: { name: true } } },
        },
        posts: {
          orderBy: { createdAt: "desc" },
          take: 20,
          include: { thread: { select: { title: true, slug: true } } },
        },
        _count: { select: { threads: true, posts: true } },
      },
    }),
    getServerSession(authOptions),
  ]);

  if (!user) notFound();

  const joined = new Date(user.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const currentUsername = session?.user?.name;
  const isSelf = currentUsername === user.username;

  return (
    <div className="space-y-4">
      <div className="border border-neutral-800 bg-neutral-950 p-4 flex flex-col sm:flex-row items-center sm:items-start gap-4">
        {isSelf ? (
          <AvatarUploader currentUrl={user.avatarUrl} username={user.username} />
        ) : (
          <div className="w-20 h-20 rounded-full border border-neutral-700 bg-neutral-900 overflow-hidden flex items-center justify-center shrink-0">
            {user.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.avatarUrl}
                alt={user.username}
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-2xl font-black uppercase text-neutral-500">
                {user.username[0]}
              </span>
            )}
          </div>
        )}

        <div className="text-center sm:text-left flex-1">
          <h1 className="text-xl font-black uppercase tracking-wide">
            {user.username}
          </h1>
          <p className="text-[11px] uppercase tracking-wider text-neutral-400 mt-1">
            {user.role} · joined {joined}
          </p>
          <p className="text-xs text-neutral-300 mt-2">
            {user._count.threads} threads · {user._count.posts} posts
          </p>
        </div>

        {!isSelf && currentUsername && (
          <Link
            href={`/messages/${user.username}`}
            className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 transition shrink-0"
          >
            Message
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="border border-neutral-800 bg-neutral-950">
          <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              » Recent threads
            </span>
          </div>
          <div className="divide-y divide-neutral-900">
            {user.threads.length === 0 ? (
              <p className="p-3 text-xs text-neutral-500">No threads yet.</p>
            ) : (
              user.threads.map((t) => (
                <Link
                  key={t.id}
                  href={`/forum/${t.slug}`}
                  className="block p-3 hover:bg-neutral-900/60"
                >
                  <div className="text-xs font-semibold text-neutral-100 truncate">
                    {t.title}
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-0.5">
                    in {t.category.name} ·{" "}
                    {new Date(t.createdAt).toLocaleDateString()}
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>

        <section className="border border-neutral-800 bg-neutral-950">
          <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
            <span className="text-xs font-bold uppercase tracking-wider text-white">
              » Recent replies
            </span>
          </div>
          <div className="divide-y divide-neutral-900">
            {user.posts.length === 0 ? (
              <p className="p-3 text-xs text-neutral-500">No replies yet.</p>
            ) : (
              user.posts.map((p) => (
                <Link
                  key={p.id}
                  href={`/forum/${p.thread.slug}`}
                  className="block p-3 hover:bg-neutral-900/60"
                >
                  <div className="text-[10px] text-neutral-500 mb-1">
                    in {p.thread.title} ·{" "}
                    {new Date(p.createdAt).toLocaleDateString()}
                  </div>
                  <div className="text-xs text-neutral-300 whitespace-pre-wrap line-clamp-3">
                    {p.body}
                  </div>
                </Link>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}