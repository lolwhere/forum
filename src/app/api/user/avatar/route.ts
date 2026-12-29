import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { checkRateLimit, isRealImage, getActiveUser } from "@/lib/security";

const MAX_SIZE = 2 * 1024 * 1024;
const ALLOWED = ["image/png", "image/jpeg", "image/webp", "image/gif"];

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

  const rl = checkRateLimit(request, "avatar", 10);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many uploads. Wait a bit." },
      { status: 429 }
    );
  }

  const formData = await request.formData();
  const file = formData.get("file") as File | null;
  if (!file) {
    return NextResponse.json({ error: "No file" }, { status: 400 });
  }
  if (file.size > MAX_SIZE) {
    return NextResponse.json(
      { error: "File too large (max 2MB)" },
      { status: 400 }
    );
  }
  if (!ALLOWED.includes(file.type)) {
    return NextResponse.json({ error: "Invalid file type" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!isRealImage(new Uint8Array(buffer), file.type)) {
    return NextResponse.json(
      { error: "File contents do not match an image" },
      { status: 400 }
    );
  }

  const ext =
    file.type === "image/png"
      ? "png"
      : file.type === "image/webp"
      ? "webp"
      : file.type === "image/gif"
      ? "gif"
      : "jpg";

  const filename = `${crypto.randomBytes(12).toString("hex")}.${ext}`;
  const uploadsDir = path.join(process.cwd(), "public", "uploads");

  await mkdir(uploadsDir, { recursive: true });
  await writeFile(path.join(uploadsDir, filename), buffer);

  const avatarUrl = `/uploads/${filename}`;
  await db.user.update({
    where: { id: userId },
    data: { avatarUrl },
  });

  return NextResponse.json({ avatarUrl });
}