"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Shoutbox } from "@/components/Shoutbox";
import { MembersBox } from "@/components/MembersBox";

type Category = { id: string; name: string };
type Thread = {
  id: string;
  title: string;
  slug: string;
  pinned: boolean;
  author: { username: string };
  category: { name: string };
};
type Stats = {
  members: number;
  threads: number;
  posts: number;
  shouts: number;
  newestUser: { username: string } | null;
  categories: { id: string; name: string; _count: { threads: number } }[];
};
type Rule = {
  id: string;
  order: number;
  body: string;
};

export default function Home() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [categories, setCategories] = useState<Category[]>([]);
  const [threads, setThreads] = useState<Thread[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [title, setTitle] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState("");

  const [rulesOpen, setRulesOpen] = useState(false);
  const [rules, setRules] = useState<Rule[]>([]);
  const [newRule, setNewRule] = useState("");
  const [ruleError, setRuleError] = useState("");
  const [ruleBusy, setRuleBusy] = useState(false);

  const role = (session?.user as { role?: string } | undefined)?.role;
  const isMod = role === "mod" || role === "admin";

  async function loadRules() {
    const res = await fetch("/api/rules");
    if (res.ok) setRules(await res.json());
  }

  async function loadThreads(query: string) {
    const url = query.trim()
      ? `/api/threads?q=${encodeURIComponent(query.trim())}`
      : "/api/threads";
    const tRes = await fetch(url);
    if (tRes.ok) setThreads(await tRes.json());
  }

  async function loadData() {
    const [cRes, sRes] = await Promise.all([
      fetch("/api/categories"),
      fetch("/api/stats"),
    ]);
    if (cRes.ok) setCategories(await cRes.json());
    if (sRes.ok) setStats(await sRes.json());
    await loadThreads("");
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      loadThreads(q);
    }, 250);
    return () => clearTimeout(t);
  }, [q]);

  async function openRules() {
    setRulesOpen(true);
    setRuleError("");
    await loadRules();
  }

  async function addRule(e: React.FormEvent) {
    e.preventDefault();
    if (!newRule.trim()) return;
    setRuleError("");
    setRuleBusy(true);

    const res = await fetch("/api/rules", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: newRule.trim() }),
    });
    const data = await res.json();
    setRuleBusy(false);

    if (!res.ok) {
      setRuleError(data.error ?? "Failed to add rule");
      return;
    }

    setNewRule("");
    loadRules();
  }

  async function editRule(rule: Rule) {
    const next = prompt("Edit rule:", rule.body);
    if (!next || !next.trim() || next.trim() === rule.body) return;

    const res = await fetch(`/api/rules/${rule.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: next.trim() }),
    });
    const data = await res.json();
    if (!res.ok) {
      setRuleError(data.error ?? "Failed to edit rule");
      return;
    }
    loadRules();
  }

  async function deleteRule(id: string) {
    if (!confirm("Remove this rule?")) return;
    const res = await fetch(`/api/rules/${id}`, { method: "DELETE" });
    if (!res.ok) {
      setRuleError("Failed to delete rule");
      return;
    }
    loadRules();
  }

  async function createThread(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/threads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, categoryId, body }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? "Could not create thread");
      return;
    }

    setTitle("");
    setBody("");
    router.push(`/forum/${data.slug}`);
  }

  return (
    <div className="space-y-4">
      <div className="border border-neutral-800 bg-neutral-950 px-4 py-2.5 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2">
        <span className="text-xs text-neutral-400">
          Welcome to hawpa forum — sign in to post and reply.
        </span>
        <input
          type="search"
          placeholder="Search..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="px-3 py-1.5 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white placeholder:text-neutral-600 w-full sm:w-60 transition"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <aside className="lg:col-span-3 space-y-4">
          <div className="border border-neutral-800 bg-neutral-950">
            <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Latest Threads
              </span>
              <span className="text-[10px] text-neutral-500">
                {threads.length} total
              </span>
            </div>
            <div className="divide-y divide-neutral-900">
              {threads.slice(0, 10).map((t) => (
                <Link
                  key={t.id}
                  href={`/forum/${t.slug}`}
                  className="block p-3 hover:bg-neutral-900/60 transition"
                >
                  <span className="inline-block text-[10px] uppercase tracking-wider border border-neutral-700 px-1.5 py-0.5 text-neutral-400 mb-1">
                    {t.category.name}
                  </span>
                  <div className="text-xs font-semibold text-neutral-200 truncate">
                    {t.pinned && "📌 "}
                    {t.title}
                  </div>
                  <div className="text-[10px] text-neutral-500 mt-1">
                    by {t.author.username}
                  </div>
                </Link>
              ))}
              {threads.length === 0 && (
                <p className="p-3 text-xs text-neutral-500">No threads yet.</p>
              )}
            </div>
          </div>
        </aside>

        <section className="lg:col-span-6 space-y-4">
          <div className="border border-neutral-800 bg-neutral-950">
            <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                » Welcome to hawpa forum
              </span>
            </div>
            <div className="p-3 text-xs text-neutral-300 space-y-2">
              <p>A community board for threads, replies, and discussion.</p>
              <p className="font-bold text-white">
                Follow the rules before posting.{" "}
                <button
                  type="button"
                  onClick={openRules}
                  className="ml-1 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 hover:bg-emerald-500 hover:text-black transition cursor-pointer"
                >
                  RULES
                </button>
              </p>
            </div>
          </div>

          {status === "authenticated" ? (
            <form
              onSubmit={createThread}
              className="border border-neutral-800 bg-neutral-950"
            >
              <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
                <span className="text-xs font-bold uppercase tracking-wider text-white">
                  » New Thread
                </span>
              </div>
              <div className="p-3 space-y-2.5">
                <input
                  type="text"
                  placeholder="Thread title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-sm bg-black border border-neutral-800 focus:border-neutral-500 outline-none"
                  required
                />

                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full px-3 py-1.5 text-xs rounded-sm bg-black border border-neutral-800 focus:border-neutral-500 outline-none"
                  required
                >
                  <option value="">Pick a category</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>

                <textarea
                  placeholder="First post..."
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-1.5 text-xs rounded-sm bg-black border border-neutral-800 focus:border-neutral-500 outline-none"
                  required
                />

                {error && <p className="text-xs text-red-400">{error}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="px-3 py-1.5 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50 transition"
                >
                  {loading ? "Creating..." : "Create Thread"}
                </button>
              </div>
            </form>
          ) : (
            <div className="border border-neutral-800 bg-neutral-950 p-3 text-xs text-neutral-400">
              <Link href="/login" className="text-white underline font-semibold">
                Sign in
              </Link>{" "}
              to create a thread.
            </div>
          )}

          <div className="border border-neutral-800 bg-neutral-950">
            <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                » Threads
              </span>
              <Link
                href="/forum"
                className="text-[10px] text-neutral-400 hover:text-white"
              >
                View all
              </Link>
            </div>
            <div className="divide-y divide-neutral-900">
              {threads.length === 0 ? (
                <p className="p-3 text-xs text-neutral-500">
                  {q.trim()
                    ? "No threads match that search."
                    : "No threads yet."}
                </p>
              ) : (
                threads.map((t) => (
                  <Link
                    key={t.id}
                    href={`/forum/${t.slug}`}
                    className="block p-3 hover:bg-neutral-900/60 transition"
                  >
                    <div className="flex justify-between items-start gap-3">
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-neutral-100 truncate">
                          {t.pinned && "📌 "}
                          {t.title}
                        </div>
                        <div className="text-[10px] text-neutral-500 mt-0.5">
                          by {t.author.username} in {t.category.name}
                        </div>
                      </div>
                      <span className="text-[10px] uppercase tracking-wider border border-neutral-800 px-1.5 py-0.5 text-neutral-400 shrink-0">
                        {t.category.name}
                      </span>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>
        </section>

        <aside className="lg:col-span-3 space-y-4">
          <div className="border border-neutral-800 bg-neutral-950">
            <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Board Info
              </span>
            </div>
            <div className="p-3 text-xs space-y-1.5 text-neutral-400">
              <div className="flex justify-between">
                <span>Members</span>
                <span className="text-white font-semibold">
                  {stats?.members ?? 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Threads</span>
                <span className="text-white font-semibold">
                  {stats?.threads ?? 0}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Posts</span>
                <span className="text-white font-semibold">
                  {stats?.posts ?? 0}
                </span>
              </div>
              {stats?.newestUser && (
                <div className="flex justify-between pt-1 border-t border-neutral-900">
                  <span>Newest</span>
                  <Link
                    href={`/user/${stats.newestUser.username}`}
                    className="text-white hover:underline"
                  >
                    {stats.newestUser.username}
                  </Link>
                </div>
              )}
            </div>
          </div>

          <MembersBox />

          <Shoutbox />

          <div className="border border-neutral-800 bg-neutral-950">
            <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white">
                Categories
              </span>
            </div>
            <div className="p-2 space-y-1">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="px-2 py-1.5 text-xs text-neutral-300 border border-neutral-900 bg-black flex justify-between"
                >
                  <span>{c.name}</span>
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {rulesOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setRulesOpen(false)}
        >
          <div
            className="w-full max-w-lg border border-neutral-700 bg-neutral-950 p-4 space-y-3 max-h-[85vh] overflow-y-auto shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center border-b border-neutral-800 pb-2">
              <span className="text-xs font-black uppercase tracking-wider text-emerald-400">
                » Forum Rules
              </span>
              <button
                onClick={() => setRulesOpen(false)}
                className="text-xs text-neutral-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {rules.length === 0 ? (
              <p className="text-xs text-neutral-500">No rules set yet.</p>
            ) : (
              <ol className="list-decimal pl-5 space-y-2 text-xs text-neutral-300">
                {rules.map((r) => (
                  <li key={r.id} className="flex justify-between items-start gap-3">
                    <span className="break-words">{r.body}</span>
                    {isMod && (
                      <span className="flex gap-2 shrink-0">
                        <button
                          onClick={() => editRule(r)}
                          className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white underline"
                        >
                          edit
                        </button>
                        <button
                          onClick={() => deleteRule(r.id)}
                          className="text-[10px] uppercase tracking-wider text-red-400 hover:text-red-300 underline"
                        >
                          delete
                        </button>
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            )}

            {isMod && (
              <form onSubmit={addRule} className="border-t border-neutral-800 pt-3 space-y-2">
                <textarea
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  placeholder="Type a new rule..."
                  rows={2}
                  className="w-full px-2.5 py-1.5 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
                  required
                />
                {ruleError && <p className="text-[11px] text-red-400">{ruleError}</p>}
                <button
                  type="submit"
                  disabled={ruleBusy}
                  className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
                >
                  {ruleBusy ? "Adding..." : "Add Rule"}
                </button>
              </form>
            )}

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setRulesOpen(false)}
                className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider border border-neutral-700 hover:border-neutral-400"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}