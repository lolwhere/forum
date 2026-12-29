import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ count: 0, messages: 0 });
  }

  const [watches, unreadDms] = await Promise.all([
    db.threadWatch.findMany({ where: { userId } }),
    db.directMessage.count({
      where: { receiverId: userId, readAt: null },
    }),
  ]);

  let totalThreads = 0;
  if (watches.length > 0) {
    const counts = await Promise.all(
      watches.map((w) =>
        db.post.count({
          where: {
            threadId: w.threadId,
            createdAt: { gt: w.lastRead },
            authorId: { not: userId },
          },
        })
      )
    );
    totalThreads = counts.reduce((a, b) => a + b, 0);
  }

  return NextResponse.json({
    count: totalThreads + unreadDms,
    messages: unreadDms,
  });
}