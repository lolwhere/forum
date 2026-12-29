import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { db } from "@/lib/db";
import { z } from "zod";

const appSchema = z.object({
  fullName: z.string().min(2).max(120),
  birthDate: z.string().min(2).max(40),
  cityRegion: z.string().min(2).max(120),
  country: z.string().min(2).max(80),
  occupation: z.string().max(120).optional(),
  telegram: z.string().max(80).optional(),
  contactEmail: z.string().email().optional().or(z.literal("")),
  motivation: z.string().min(10).max(2000),
});

export async function GET() {
  const session = await getServerSession(authOptions);
  const user = session?.user as { id?: string; role?: string } | undefined;
  if (!user?.id) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  if (user.role === "admin" || user.role === "secretary" || user.role === "mod") {
    const all = await db.membershipApplication.findMany({
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { username: true, avatarUrl: true } },
      },
    });
    return NextResponse.json(all);
  }

  const mine = await db.membershipApplication.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(mine);
}

export async function POST(request: Request) {
  const session = await getServerSession(authOptions);
  const userId = (session?.user as { id?: string } | undefined)?.id;
  if (!userId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const dbUser = await db.user.findUnique({
    where: { id: userId },
    select: { banned: true },
  });
  if (dbUser?.banned) {
    return NextResponse.json({ error: "Account is banned" }, { status: 403 });
  }

  const pending = await db.membershipApplication.findFirst({
    where: { userId, status: { in: ["pending", "approved"] } },
  });
  if (pending) {
    return NextResponse.json(
      { error: "You already have an active or pending application" },
      { status: 409 }
    );
  }

  const json = await request.json();
  const parsed = appSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0].message },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const app = await db.membershipApplication.create({
    data: {
      userId,
      fullName: d.fullName.trim(),
      birthDate: d.birthDate.trim(),
      cityRegion: d.cityRegion.trim(),
      country: d.country.trim(),
      occupation: d.occupation?.trim() || null,
      telegram: d.telegram?.trim() || null,
      contactEmail: d.contactEmail?.trim() || null,
      motivation: d.motivation.trim(),
    },
  });

  return NextResponse.json(app, { status: 201 });
}