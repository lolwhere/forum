import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { checkRateLimit, getActiveUser } from "@/lib/security";

const createPostSchema = z.object({
  threadId: z.string().min(1),
  body: z.string().min(1).max(20000),
});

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

  const rl = checkRateLimit(request, "post", 20);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Posting too fast. Slow down." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = createPostSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const thread = await db.thread.findUnique({
    where: { id: parsed.data.threadId },
    select: { locked: true },
  });
  if (!thread) {
    return NextResponse.json({ error: "Thread not found" }, { status: 404 });
  }
  if (thread.locked) {
    return NextResponse.json({ error: "Thread is locked" }, { status: 403 });
  }

  const post = await db.post.create({
    data: {
      threadId: parsed.data.threadId,
      body: parsed.data.body,
      authorId: userId,
    },
  });

  return NextResponse.json({ id: post.id }, { status: 201 });
}