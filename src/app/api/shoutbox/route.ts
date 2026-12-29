import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { checkRateLimit, getActiveUser } from "@/lib/security";

const shoutSchema = z.object({
  body: z.string().min(1).max(280),
  replyToId: z.string().optional(),
});

export async function GET() {
  const shouts = await db.shout.findMany({
    orderBy: { createdAt: "desc" },
    take: 25,
    include: {
      author: { select: { username: true, role: true } },
      replyTo: {
        select: {
          body: true,
          author: { select: { username: true } },
        },
      },
    },
  });

  const formatted = shouts.reverse().map((s) => ({
    id: s.id,
    body: s.body,
    createdAt: s.createdAt,
    author: s.author,
    replyTo: s.replyTo
      ? {
          username: s.replyTo.author.username,
          body: s.replyTo.body,
        }
      : null,
  }));

  return NextResponse.json(formatted);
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

  const rl = checkRateLimit(request, "shoutbox", 30);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Shouting too fast. Slow down." },
      { status: 429 }
    );
  }

  const json = await request.json();
  const parsed = shoutSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const shout = await db.shout.create({
    data: {
      body: parsed.data.body,
      authorId: userId,
      replyToId: parsed.data.replyToId ?? null,
    },
    include: {
      author: { select: { username: true, role: true } },
      replyTo: {
        select: {
          body: true,
          author: { select: { username: true } },
        },
      },
    },
  });

  return NextResponse.json(shout, { status: 201 });
}

export async function DELETE(request: Request) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (user.role !== "mod" && user.role !== "admin") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) {
    return NextResponse.json({ error: "Missing id" }, { status: 400 });
  }

  await db.shout.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}