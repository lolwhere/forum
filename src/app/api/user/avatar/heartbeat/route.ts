import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function POST() {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  await db.user.update({
    where: { id: userId },
    data: { lastSeen: new Date() },
  });

  return NextResponse.json({ ok: true });
}