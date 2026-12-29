import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { checkRateLimit, getActiveUser } from "@/lib/security";

const sendSchema = z.object({
  body: z.string().min(1).max(2000),
});

async function getThread(userId: string, otherUsername: string) {
  const other = await db.user.findUnique({
    where: { username: otherUsername },
    select: { id: true, username: true, avatarUrl: true, role: true },
  });
  if (!other) return null;

  await db.directMessage.updateMany({
    where: { senderId: other.id, receiverId: userId, readAt: null },
    data: { readAt: new Date() },
  });

  const messages = await db.directMessage.findMany({
    where: {
      OR: [
        { senderId: userId, receiverId: other.id },
        { senderId: other.id, receiverId: userId },
      ],
    },
    orderBy: { createdAt: "asc" },
    take: 100,
    include: {
      sender: { select: { id: true, username: true, avatarUrl: true } },
      receiver: { select: { id: true, username: true, avatarUrl: true } },
    },
  });

  return { other, messages };
}

export async function GET(
  request: Request,
  { params }: { params: { username: string } }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const data = await getThread(userId, params.username);
  if (!data) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  return NextResponse.json(data);
}

export async function POST(
  request: Request,
  { params }: { params: { username: string } }
) {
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

  const other = await db.user.findUnique({
    where: { username: params.username },
    select: { id: true },
  });
  if (!other) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }
  if (other.id === userId) {
    return NextResponse.json(
      { error: "Cannot message yourself" },
      { status: 400 }
    );
  }

  const dm = await db.directMessage.create({
    data: {
      senderId: userId,
      receiverId: other.id,
      body: parsed.data.body.trim(),
    },
  });

  return NextResponse.json(dm, { status: 201 });
}