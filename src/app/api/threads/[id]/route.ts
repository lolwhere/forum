import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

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
  const data: { pinned?: boolean; locked?: boolean } = {};
  if (typeof body.pinned === "boolean") data.pinned = body.pinned;
  if (typeof body.locked === "boolean") data.locked = body.locked;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
  }

  const thread = await db.thread.update({
    where: { id: params.id },
    data,
  });

  return NextResponse.json({
    id: thread.id,
    pinned: thread.pinned,
    locked: thread.locked,
  });
}

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const auth = await requireMod();
  if ("error" in auth) {
    return NextResponse.json({ error: auth.error }, { status: auth.status });
  }

  await db.thread.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}