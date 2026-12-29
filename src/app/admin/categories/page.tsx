"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

type Category = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  _count: { threads: number };
};

export default function AdminCategoriesPage() {
  const { data: session, status } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function load() {
    const res = await fetch("/api/categories");
    if (res.ok) setCategories(await res.json());
  }

  useEffect(() => {
    load();
  }, []);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isMod = role === "mod" || role === "admin";

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      setError(data.error ?? "Failed");
      return;
    }
    setName("");
    setDescription("");
    load();
  }

  async function rename(id: string, currentName: string) {
    const newName = prompt("New name:", currentName);
    if (!newName || newName.trim() === currentName) return;
    const res = await fetch(`/api/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newName.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error ?? "Failed");
      return;
    }
    load();
  }

  async function remove(id: string) {
    if (!confirm("Delete this category?")) return;
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error ?? "Failed");
      return;
    }
    load();
  }

  if (status === "loading") {
    return <p className="text-xs text-neutral-500">Loading...</p>;
  }

  if (!isMod) {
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
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Category Admin
          </span>
        </div>
        <form onSubmit={create} className="p-3 space-y-2.5">
          <input
            type="text"
            placeholder="Category name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none"
            required
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-1.5 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none"
          />
          {error && <p className="text-xs text-red-400">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
          >
            {loading ? "Creating..." : "Create Category"}
          </button>
        </form>
      </div>

      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Existing Categories
          </span>
        </div>
        <div className="divide-y divide-neutral-900">
          {categories.map((c) => (
            <div
              key={c.id}
              className="p-3 flex items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-semibold text-white">{c.name}</div>
                <div className="text-[10px] text-neutral-500">
                  /{c.slug} · {c._count.threads}{" "}
                  {c._count.threads === 1 ? "thread" : "threads"}
                  {c.description ? ` · ${c.description}` : ""}
                </div>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  onClick={() => rename(c.id, c.name)}
                  className="px-2 py-1 text-[10px] uppercase tracking-wider border border-neutral-700 hover:border-neutral-400"
                >
                  Rename
                </button>
                <button
                  onClick={() => remove(c.id)}
                  className="px-2 py-1 text-[10px] uppercase tracking-wider border border-neutral-700 hover:border-red-500 hover:text-red-400"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}