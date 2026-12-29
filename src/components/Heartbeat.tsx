"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";

export function Heartbeat() {
  const { data: session } = useSession();

  useEffect(() => {
    if (!session?.user) return;

    async function ping() {
      await fetch("/api/user/heartbeat", { method: "POST" });
    }

    ping();
    const t = setInterval(ping, 60000);
    return () => clearInterval(t);
  }, [session]);

  return null;
}