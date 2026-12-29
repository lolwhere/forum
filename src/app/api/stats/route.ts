export const dynamic = "force-dynamic";

import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const now = Date.now();
  const onlineCutoff = new Date(now - 15 * 60 * 1000);
  const dayCutoff = new Date(now - 24 * 60 * 60 * 1000);

  const [
    members,
    threads,
    posts,
    shouts,
    onlineMembers,
    activeToday,
    newestUser,
    recentUsers,
    categories,
  ] = await Promise.all([
    db.user.count(),
    db.thread.count(),
    db.post.count(),
    db.shout.count(),
    db.user.count({ where: { lastSeen: { gte: onlineCutoff } } }),
    db.user.count({ where: { lastSeen: { gte: dayCutoff } } }),
    db.user.findFirst({
      orderBy: { createdAt: "desc" },
      select: { username: true, avatarUrl: true },
    }),
    db.user.findMany({
      orderBy: { lastSeen: "desc" },
      take: 5,
      select: { username: true, avatarUrl: true, lastSeen: true, role: true },
    }),
    db.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { threads: true } } },
    }),
  ]);

  return NextResponse.json({
    members,
    threads,
    posts,
    shouts,
    onlineMembers,
    activeToday,
    newestUser,
    recentUsers,
    categories,
  });
}