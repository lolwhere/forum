"use client";

import Link from "next/link";

export function AvatarUploader({
  currentUrl,
  username,
}: {
  currentUrl: string | null;
  username: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="w-20 h-20 rounded-full border border-neutral-700 bg-neutral-900 overflow-hidden flex items-center justify-center">
        {currentUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentUrl}
            alt="avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="text-2xl font-black uppercase text-neutral-500">
            {username[0] ?? "?"}
          </span>
        )}
      </div>

      <Link
        href={`/user/${username}/avatar`}
        className="px-2.5 py-1 text-[10px] uppercase tracking-wider border border-neutral-700 hover:border-neutral-400 transition"
      >
        {currentUrl ? "Change avatar" : "Upload avatar"}
      </Link>
    </div>
  );
}