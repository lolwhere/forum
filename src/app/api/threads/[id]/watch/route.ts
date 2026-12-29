import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ watching: false, unread: 0 });
  }

  const watch = await db.threadWatch.findUnique({
    where: {
      userId_threadId: { userId, threadId: params.id },
    },
  });

  if (!watch) {
    return NextResponse.json({ watching: false, unread: 0 });
  }

  const unread = await db.post.count({
    where: {
      threadId: params.id,
      createdAt: { gt: watch.lastRead },
      authorId: { not: userId },
    },
  });

  return NextResponse.json({ watching: true, unread });
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const existing = await db.threadWatch.findUnique({
    where: { userId_threadId: { userId, threadId: params.id } },
  });

  if (existing) {
    await db.threadWatch.delete({ where: { id: existing.id } });
    return NextResponse.json({ watching: false });
  }

  const watch = await db.threadWatch.create({
    data: { userId, threadId: params.id },
  });
  return NextResponse.json({ watching: true, lastRead: watch.lastRead });
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  await db.threadWatch.upsert({
    where: { userId_threadId: { userId, threadId: params.id } },
    update: { lastRead: new Date() },
    create: { userId, threadId: params.id, lastRead: new Date() },
  });

  return NextResponse.json({ ok: true });
}