import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { checkRateLimit, getActiveUser } from "@/lib/security";

const sendSchema = z.object({
  receiverUsername: z.string().min(1),
  body: z.string().min(1).max(2000),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const messages = await db.directMessage.findMany({
    where: {
      OR: [{ senderId: userId }, { receiverId: userId }],
    },
    orderBy: { createdAt: "desc" },
    take: 60,
    include: {
      sender: { select: { id: true, username: true, avatarUrl: true } },
      receiver: { select: { id: true, username: true, avatarUrl: true } },
    },
  });

  const conversations = new Map<
    string,
    {
      username: string;
      avatarUrl: string | null;
      lastMessage: string;
      lastAt: string;
      unread: number;
    }
  >();

  for (const m of messages) {
    const other = m.senderId === userId ? m.receiver : m.sender;
    const existing = conversations.get(other.username);
    const isUnread = m.receiverId === userId && !m.readAt;

    if (!existing) {
      conversations.set(other.username, {
        username: other.username,
        avatarUrl: other.avatarUrl,
        lastMessage: m.body,
        lastAt: m.createdAt.toISOString(),
        unread: isUnread ? 1 : 0,
      });
    } else if (isUnread) {
      existing.unread += 1;
    }
  }

  return NextResponse.json(Array.from(conversations.values()));
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const active = await getActiveUser(userId);
  if (!active) {
    return NextResponse.json({ error: "Account is banned" }, { status: 403 });
  }

  const rl = checkRateLimit(request, "dm", 25);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many messages. Slow down." },
      { status: 429 }
    );
  }

  const json = await request.json();
  const parsed = sendSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const receiver = await db.user.findUnique({
    where: { username: parsed.data.receiverUsername },
    select: { id: true },
  });
  if (!receiver) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (receiver.id === userId) {
    return NextResponse.json(
      { error: "Cannot message yourself" },
      { status: 400 }
    );
  }

  const dm = await db.directMessage.create({
    data: {
      senderId: userId,
      receiverId: receiver.id,
      body: parsed.data.body.trim(),
    },
  });

  return NextResponse.json(dm, { status: 201 });
}