export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const members = await db.user.findMany({
    orderBy: { lastSeen: "desc" },
    select: {
      id: true,
      username: true,
      role: true,
      banned: true,
      avatarUrl: true,
      createdAt: true,
      lastSeen: true,
      _count: { select: { threads: true, posts: true } },
    },
  });

  return NextResponse.json(members);
}