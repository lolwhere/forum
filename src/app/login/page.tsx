"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await signIn("credentials", {
      username,
      password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      setError("Invalid username or password");
      return;
    }

    router.push("/");
  }

  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-sm bg-neutral-950 border border-neutral-800 p-6 space-y-4"
      >
        <div className="border-b border-neutral-800 pb-3">
          <h1 className="text-lg font-black uppercase tracking-wider text-white">
            » Sign in
          </h1>
          <p className="text-[11px] text-neutral-400 mt-1">
            Welcome back to the bench.
          </p>
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
            required
          />
        </div>

        <div>
          <label className="block text-[10px] uppercase tracking-wider text-neutral-400 mb-1">
            Password
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 text-xs bg-black border border-neutral-800 focus:border-neutral-500 outline-none text-white"
            required
          />
        </div>

        {error && <p className="text-xs text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50 transition"
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <p className="text-[11px] text-neutral-400 text-center">
          No account?{" "}
          <Link href="/register" className="text-white underline hover:text-neutral-300">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}