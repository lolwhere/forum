import { db } from "@/lib/db";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function getClientKey(request: Request, action: string) {
  const fwd = request.headers.get("x-forwarded-for");
  const ip = fwd ? fwd.split(",")[0].trim() : "local";
  return `${action}:${ip}`;
}

export function checkRateLimit(
  request: Request,
  action: string,
  limit: number,
  windowMs = 10 * 60 * 1000
): { ok: boolean; retryAfterSec?: number } {
  const key = getClientKey(request, action);
  const now = Date.now();
  const b = buckets.get(key);

  if (!b || now > b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true };
  }

  if (b.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.ceil((b.resetAt - now) / 1000),
    };
  }

  b.count += 1;
  return { ok: true };
}

export function isRealImage(buf: Uint8Array, mime: string): boolean {
  if (buf.length < 12) return false;
  const b = buf;

  const isPng =
    b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47;
  const isJpg = b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
  const isGif =
    b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38;
  const isWebp =
    b[0] === 0x52 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x46 &&
    b[8] === 0x57 &&
    b[9] === 0x45 &&
    b[10] === 0x42 &&
    b[11] === 0x50;

  if (mime === "image/png" && isPng) return true;
  if (mime === "image/jpeg" && isJpg) return true;
  if (mime === "image/gif" && isGif) return true;
  if (mime === "image/webp" && isWebp) return true;
  return false;
}

export async function getActiveUser(userId: string | undefined) {
  if (!userId) return null;
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true, banned: true, username: true },
  });
  if (!user || user.banned) return null;
  return user;
}