"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

type AppItem = {
  id: string;
  fullName: string;
  birthDate: string;
  cityRegion: string;
  country: string;
  occupation: string | null;
  telegram: string | null;
  contactEmail: string | null;
  motivation: string;
  status: string;
  reviewNote: string | null;
  createdAt: string;
  user: { username: string; avatarUrl: string | null };
};

type ArchiveItem = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  fileUrl: string | null;
  content: string | null;
  createdAt: string;
};

export default function AdminMembershipPage() {
  const { data: session, status } = useSession();
  const [apps, setApps] = useState<AppItem[]>([]);
  const [archive, setArchive] = useState<ArchiveItem[]>([]);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [description, setDescription] = useState("");
  const [fileUrl, setFileUrl] = useState("");
  const [content, setContent] = useState("");
  const [archError, setArchError] = useState("");
  const [busy, setBusy] = useState(false);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const canManage =
    role === "admin" || role === "secretary" || role === "mod";

  async function load() {
    const [aRes, arRes] = await Promise.all([
      fetch("/api/membership"),
      fetch("/api/archive"),
    ]);
    if (aRes.ok) setApps(await aRes.json());
    if (arRes.ok) setArchive(await arRes.json());
  }

  useEffect(() => {
    if (session?.user) load();
  }, [session]);

  async function review(id: string, nextStatus: "approved" | "rejected") {
    const note = prompt("Review note (optional):") || "";
    await fetch(`/api/membership/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus, reviewNote: note }),
    });
    load();
  }

  async function addArchive(e: React.FormEvent) {
    e.preventDefault();
    setArchError("");
    setBusy(true);

    try {
      const res = await fetch("/api/archive", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          category,
          description,
          fileUrl,
          content,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setArchError(data.error ?? "Failed to add archive item");
        return;
      }

      setTitle("");
      setDescription("");
      setFileUrl("");
      setContent("");
      await load();
    } catch {
      setArchError("Network error — check dev server terminal");
    } finally {
      setBusy(false);
    }
  }

  async function delArchive(id: string) {
    if (!confirm("Delete this archive item?")) return;
    await fetch(`/api/archive/${id}`, { method: "DELETE" });
    load();
  }

  if (status === "loading") {
    return <p className="text-xs text-neutral-500">Loading...</p>;
  }

  if (!canManage) {
    return (
      <div className="border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-400">
        Forbidden.{" "}
        <Link href="/" className="underline text-white">
          Go home
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Membership Applications ({apps.length})
          </span>
          <Link
            href="/archive"
            className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
          >
            Public Archive
          </Link>
        </div>

        <div className="divide-y divide-neutral-900">
          {apps.length === 0 ? (
            <p className="p-4 text-xs text-neutral-500">
              No applications yet.
            </p>
          ) : (
            apps.map((a) => (
              <div key={a.id} className="p-4 space-y-2 text-xs">
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <div className="font-bold text-white uppercase">
                      {a.fullName}{" "}
                      <span className="text-neutral-500 font-normal normal-case">
                        (@{a.user.username})
                      </span>
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      {a.birthDate} · {a.cityRegion}, {a.country}
                      {a.occupation ? ` · ${a.occupation}` : ""}
                    </div>
                    <div className="text-[10px] text-neutral-400">
                      {a.telegram ? `TG: ${a.telegram} · ` : ""}
                      {a.contactEmail ? `Email: ${a.contactEmail}` : ""}
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 text-[10px] font-bold uppercase border shrink-0 ${
                      a.status === "approved"
                        ? "border-green-500 text-green-400"
                        : a.status === "rejected"
                        ? "border-red-500 text-red-400"
                        : "border-yellow-500 text-yellow-400"
                    }`}
                  >
                    {a.status}
                  </span>
                </div>

                <p className="text-neutral-300 bg-black border border-neutral-900 p-2 whitespace-pre-wrap">
                  {a.motivation}
                </p>

                {a.reviewNote && (
                  <p className="text-[10px] text-neutral-400">
                    Note: {a.reviewNote}
                  </p>
                )}

                {a.status === "pending" && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => review(a.id, "approved")}
                      className="px-2.5 py-1 text-[10px] font-bold uppercase bg-green-600 text-black hover:bg-green-500"
                    >
                      Approve
                    </button>
                    <button
                      onClick={() => review(a.id, "rejected")}
                      className="px-2.5 py-1 text-[10px] font-bold uppercase bg-red-600 text-white hover:bg-red-500"
                    >
                      Reject
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>

      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Add Archive Content
          </span>
        </div>

        <form onSubmit={addArchive} className="p-4 space-y-3 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
              required
            />
            <input
              type="text"
              placeholder="Category (e.g. Documents, Media)"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
              required
            />
          </div>

          <input
            type="text"
            placeholder="Short description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
          />

          <input
            type="url"
            placeholder="Image/Video/File link (https://...jpg, .mp4, etc.)"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            className="w-full px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
          />

          <textarea
            placeholder="Text content (optional)"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={4}
            className="w-full px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
          />

          {archError && <p className="text-red-400">{archError}</p>}

          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
          >
            {busy ? "Adding..." : "Add to Archive"}
          </button>
        </form>

        <div className="border-t border-neutral-800 divide-y divide-neutral-900">
          {archive.map((item) => (
            <div
              key={item.id}
              className="p-3 flex justify-between items-center gap-3 text-xs"
            >
              <div>
                <div className="font-bold text-white">{item.title}</div>
                <div className="text-[10px] text-neutral-500">
                  {item.category} ·{" "}
                  {new Date(item.createdAt).toLocaleDateString()}
                </div>
              </div>
              <button
                onClick={() => delArchive(item.id)}
                className="text-[10px] uppercase text-red-400 hover:text-red-300 underline"
              >
                delete
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}