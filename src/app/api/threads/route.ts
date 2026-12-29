import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";
import { checkRateLimit, getActiveUser } from "@/lib/security";

const createThreadSchema = z.object({
  title: z.string().min(3).max(120),
  categoryId: z.string().min(1),
  body: z.string().min(1).max(20000),
});

function slugify(text: string) {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "") +
    "-" +
    Date.now().toString(36)
  );
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim();

  const threads = await db.thread.findMany({
    where: q
      ? {
          OR: [
            { title: { contains: q, mode: "insensitive" } },
            {
              posts: {
                some: { body: { contains: q, mode: "insensitive" } },
              },
            },
          ],
        }
      : undefined,
    orderBy: [{ pinned: "desc" }, { updatedAt: "desc" }],
    take: 100,
    include: {
      author: { select: { username: true } },
      category: { select: { name: true } },
    },
  });

  return NextResponse.json(threads);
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

  const rl = checkRateLimit(request, "thread", 10);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many threads. Slow down." },
      { status: 429 }
    );
  }

  const body = await request.json();
  const parsed = createThreadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const { title, categoryId, body: postBody } = parsed.data;

  const thread = await db.thread.create({
    data: {
      title,
      slug: slugify(title),
      categoryId,
      authorId: userId,
      posts: {
        create: {
          body: postBody,
          authorId: userId,
        },
      },
    },
  });

  return NextResponse.json(
    { id: thread.id, slug: thread.slug },
    { status: 201 }
  );
}