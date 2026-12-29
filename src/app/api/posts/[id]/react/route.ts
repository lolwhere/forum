import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const reactSchema = z.object({
  value: z.union([z.literal(1), z.literal(-1)]),
});

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const json = await request.json();
  const parsed = reactSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid value" }, { status: 400 });
  }

  const existing = await db.postReaction.findUnique({
    where: { postId_userId: { postId: params.id, userId } },
  });

  if (existing && existing.value === parsed.data.value) {
    await db.postReaction.delete({ where: { id: existing.id } });
  } else if (existing) {
    await db.postReaction.update({
      where: { id: existing.id },
      data: { value: parsed.data.value },
    });
  } else {
    await db.postReaction.create({
      data: { postId: params.id, userId, value: parsed.data.value },
    });
  }

  const [up, down] = await Promise.all([
    db.postReaction.count({
      where: { postId: params.id, value: 1 },
    }),
    db.postReaction.count({
      where: { postId: params.id, value: -1 },
    }),
  ]);

  const myReaction = await db.postReaction.findUnique({
    where: { postId_userId: { postId: params.id, userId } },
  });

  return NextResponse.json({
    up,
    down,
    my: myReaction?.value ?? 0,
  });
}