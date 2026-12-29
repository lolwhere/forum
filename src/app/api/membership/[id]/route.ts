import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const reviewSchema = z.object({
  status: z.enum(["approved", "rejected", "pending"]),
  reviewNote: z.string().max(500).optional(),
});

export async function PATCH(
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

  const json = await request.json();
  const parsed = reviewSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid data" }, { status: 400 });
  }

  const updated = await db.membershipApplication.update({
    where: { id: params.id },
    data: {
      status: parsed.data.status,
      reviewNote: parsed.data.reviewNote?.trim() || null,
    },
  });

  return NextResponse.json(updated);
}