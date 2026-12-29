"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";

export default function AdminUsersPage() {
  const { data: session, status } = useSession();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("member");
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const myRole = (session?.user as { role?: string } | undefined)?.role;

  if (status === "loading") {
    return <p className="text-xs text-neutral-500">Loading...</p>;
  }

  if (myRole !== "admin") {
    return (
      <div className="border border-neutral-800 bg-neutral-950 p-4 text-xs text-neutral-400">
        Forbidden.{" "}
        <Link href="/" className="underline text-white">
          Go home
        </Link>
      </div>
    );
  }

  async function createUser(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMsg("");
    setBusy(true);

    const res = await fetch("/api/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role }),
    });

    const data = await res.json();
    setBusy(false);

    if (!res.ok) {
      setError(data.error ?? "Failed to create user");
      return;
    }

    setMsg(`Created account: ${data.username} (${data.role})`);
    setUsername("");
    setPassword("");
    setRole("member");
  }

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Create Account Manually (Admin)
          </span>
        </div>

        <form onSubmit={createUser} className="p-4 space-y-3 text-xs">
          <p className="text-neutral-400">
            Public registration is disabled. Verify the person on Telegram first,
            then create their forum account here.
          </p>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
              Username
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
              Password
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
              required
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
              Role
            </label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3 py-1.5 bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
            >
              <option value="member">member</option>
              <option value="official">official (vetted)</option>
              <option value="secretary">secretary</option>
              <option value="mod">mod</option>
              <option value="admin">admin</option>
            </select>
          </div>

          {error && <p className="text-red-400">{error}</p>}
          {msg && <p className="text-green-400">{msg}</p>}

          <button
            type="submit"
            disabled={busy}
            className="px-4 py-2 text-[10px] font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
          >
            {busy ? "Creating..." : "Create Account"}
          </button>
        </form>
      </div>
    </div>
  );
}