import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const itemSchema = z.object({
  title: z.string().min(2).max(160),
  category: z.string().min(2).max(60),
  description: z.string().max(500).optional(),
  fileUrl: z.string().optional(),
  content: z.string().max(20000).optional(),
});

export async function GET() {
  const items = await db.archiveItem.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  try {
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
    const parsed = itemSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0].message },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const item = await db.archiveItem.create({
      data: {
        title: d.title.trim(),
        category: d.category.trim(),
        description: d.description?.trim() || null,
        fileUrl: d.fileUrl?.trim() || null,
        content: d.content?.trim() || null,
      },
    });

    return NextResponse.json(item, { status: 201 });
  } catch (err) {
    console.error("Archive POST error:", err);
    return NextResponse.json(
      { error: "Failed to create archive item" },
      { status: 500 }
    );
  }
}