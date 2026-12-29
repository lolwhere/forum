import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const ruleSchema = z.object({
  body: z.string().min(2).max(500),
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

  const json = await request.json();
  const parsed = ruleSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const rule = await db.rule.update({
    where: { id: params.id },
    data: { body: parsed.data.body.trim() },
  });

  return NextResponse.json(rule);
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireMod();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  await db.rule.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}