import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "Registration is closed. Contact operator on Telegram." },
    { status: 403 }
  );
}