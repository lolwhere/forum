import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";

export async function DELETE(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  if (
    user.role !== "admin" &&
    user.role !== "secretary" &&
    user.role !== "mod"
  ) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.archiveItem.delete({ where: { id: params.id } });
  return NextResponse.json({ ok: true });
}