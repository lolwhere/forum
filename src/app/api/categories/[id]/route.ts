import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const categorySchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().max(200).optional(),
});

async function requireMod() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) return { error: "Not signed in", status: 401 };
  if (user.role !== "mod" && user.role !== "admin") {
    return { error: "Forbidden", status: 403 };
  }
  return { user };
}

export async function PATCH(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireMod();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const body = await request.json();
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const name = parsed.data.name.trim();
  const existing = await db.category.findFirst({
    where: { name, NOT: { id: params.id } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "Category name already taken" },
      { status: 409 }
    );
  }

  const category = await db.category.update({
    where: { id: params.id },
    data: {
      name,
      description: parsed.data.description?.trim() || null,
    },
  });

  return NextResponse.json(category);
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireMod();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  const threadCount = await db.thread.count({
    where: { categoryId: params.id },
  });
  if (threadCount > 0) {
    return NextResponse.json(
      { error: "Cannot delete category with existing threads" },
      { status: 409 }
    );
  }

  await db.category.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}