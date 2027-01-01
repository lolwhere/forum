import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

function isImageUrl(url: string) {
  return /\.(png|jpe?g|gif|webp|svg)(\?.*)?$/i.test(url) || url.startsWith("data:image/");
}

function isVideoUrl(url: string) {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url) || url.startsWith("data:video/");
}

export default async function ArchivePage() {
  const [items, session] = await Promise.all([
    db.archiveItem.findMany({
      orderBy: { createdAt: "desc" },
    }),
    getServerSession(authOptions),
  ]);

  const user = session?.user as { role?: string } | undefined;
  const canManage =
    user?.role === "admin" ||
    user?.role === "secretary" ||
    user?.role === "mod";

  return (
    <div className="max-w-3xl mx-auto space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Official Content Archive
          </span>
          {canManage && (
            <Link
              href="/admin/membership"
              className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
            >
              Manage Archive
            </Link>
          )}
        </div>

        <div className="divide-y divide-neutral-900">
          {items.length === 0 ? (
            <p className="p-4 text-xs text-neutral-500">
              No archived content yet.
            </p>
          ) : (
            items.map((item) => (
              <div key={item.id} className="p-4 space-y-2">
                <div className="flex justify-between items-start gap-3">
                  <span className="text-[10px] uppercase tracking-wider border border-neutral-800 px-1.5 py-0.5 text-neutral-400">
                    {item.category}
                  </span>
                  <span className="text-[10px] text-neutral-500">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h2 className="text-sm font-bold text-white">{item.title}</h2>
                {item.description && (
                  <p className="text-xs text-neutral-400">{item.description}</p>
                )}
                {item.content && (
                  <p className="text-xs text-neutral-300 whitespace-pre-wrap">
                    {item.content}
                  </p>
                )}
                {item.fileUrl && isImageUrl(item.fileUrl) && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.fileUrl}
                    alt={item.title}
                    className="max-h-96 rounded border border-neutral-800 object-contain"
                  />
                )}
                {item.fileUrl && isVideoUrl(item.fileUrl) && (
                  <video
                    src={item.fileUrl}
                    controls
                    className="w-full max-h-96 rounded border border-neutral-800 bg-black"
                  />
                )}
                {item.fileUrl && !isImageUrl(item.fileUrl) && !isVideoUrl(item.fileUrl) && (
                  <a
                    href={item.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block text-xs text-white underline hover:text-neutral-300"
                  >
                    Open archived file →
                  </a>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}