"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AvatarCropPage({
  params,
}: {
  params: { username: string };
}) {
  const { data: session, update } = useSession();
  const router = useRouter();

  const [file, setFile] = useState<File | null>(null);
  const [imgSrc, setImgSrc] = useState("");
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (session?.user?.name && session.user.name !== params.username) {
      router.push(`/user/${params.username}`);
    }
  }, [session, params.username, router]);

  function onFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setError("");
    setFile(f);
    setZoom(1);
    setOffset({ x: 0, y: 0 });

    const reader = new FileReader();
    reader.onload = () => {
      const src = reader.result as string;
      setImgSrc(src);
      const img = new Image();
      img.onload = () => setImgSize({ w: img.width, h: img.height });
      img.src = src;
    };
    reader.readAsDataURL(f);
  }

  function onMouseDown(e: React.MouseEvent) {
    setDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  }

  function onMouseMove(e: React.MouseEvent) {
    if (!dragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }

  function onMouseUp() {
    setDragging(false);
  }

  async function saveCrop() {
    if (!imgSrc || !file) return;
    setError("");
    setSaving(true);

    try {
      const SIZE = 256;
      const canvas = document.createElement("canvas");
      canvas.width = SIZE;
      canvas.height = SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx || !previewRef.current) throw new Error("Canvas failed");

      const previewBox = previewRef.current.getBoundingClientRect();
      const boxSize = previewBox.width;

      const img = new Image();
      img.src = imgSrc;
      await new Promise((res) => {
        img.onload = res;
      });

      // base scale so image fits nicely at zoom = 1
      const baseScale = Math.max(boxSize / img.width, boxSize / img.height);
      const totalScale = baseScale * zoom;

      const drawW = img.width * totalScale;
      const drawH = img.height * totalScale;

      // center of the preview box + drag offset
      const drawX = (boxSize - drawW) / 2 + offset.x;
      const drawY = (boxSize - drawH) / 2 + offset.y;

      // map from preview pixels to canvas pixels
      const ratio = SIZE / boxSize;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.drawImage(
        img,
        drawX * ratio,
        drawY * ratio,
        drawW * ratio,
        drawH * ratio
      );

      const blob: Blob | null = await new Promise((resolve) =>
        canvas.toBlob((b) => resolve(b), "image/png")
      );
      if (!blob) throw new Error("Could not export crop");

      const fd = new FormData();
      fd.append("file", new File([blob], "avatar.png", { type: "image/png" }));

      const res = await fetch("/api/user/avatar", {
        method: "POST",
        body: fd,
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error ?? "Upload failed");
        setSaving(false);
        return;
      }

      await update({ avatarUrl: data.avatarUrl });
      router.push(`/user/${params.username}`);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Save failed");
      setSaving(false);
    }
  }

  return (
    <div className="max-w-md mx-auto space-y-4">
      <div className="border border-neutral-800 bg-neutral-950">
        <div className="border-b border-neutral-800 bg-neutral-900 px-3 py-2 flex justify-between items-center">
          <span className="text-xs font-bold uppercase tracking-wider text-white">
            » Set Profile Picture
          </span>
          <Link
            href={`/user/${params.username}`}
            className="text-[10px] uppercase tracking-wider text-neutral-400 hover:text-white"
          >
            Cancel
          </Link>
        </div>

        <div className="p-4 space-y-4">
          {!imgSrc ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={onFileChange}
                className="hidden"
              />
              <button
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 transition"
              >
                Choose Image
              </button>
              <p className="text-[10px] text-neutral-500">
                PNG, JPG, or WEBP · max 2MB
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col items-center gap-3">
                <div
                  ref={previewRef}
                  onMouseDown={onMouseDown}
                  onMouseMove={onMouseMove}
                  onMouseUp={onMouseUp}
                  onMouseLeave={onMouseUp}
                  className="relative w-64 h-64 rounded-full border border-neutral-700 bg-black overflow-hidden cursor-grab active:cursor-grabbing select-none"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt="crop preview"
                    draggable={false}
                    style={{
                      position: "absolute",
                      left: "50%",
                      top: "50%",
                      transform: `translate(calc(-50% + ${offset.x}px), calc(-50% + ${offset.y}px)) scale(${zoom})`,
                      maxWidth: "none",
                      // base fit
                      width: imgSize.w && imgSize.h
                        ? imgSize.w >= imgSize.h
                          ? "100%"
                          : "auto"
                        : "100%",
                      height: imgSize.w && imgSize.h
                        ? imgSize.h > imgSize.w
                          ? "100%"
                          : "auto"
                        : "auto",
                    }}
                  />
                </div>

                <div className="w-full space-y-1.5">
                  <div className="flex justify-between text-[10px] uppercase tracking-wider text-neutral-400">
                    <span>Zoom</span>
                    <span>{zoom.toFixed(2)}x</span>
                  </div>
                  <input
                    type="range"
                    min={1}
                    max={3}
                    step={0.01}
                    value={zoom}
                    onChange={(e) => setZoom(parseFloat(e.target.value))}
                    className="w-full accent-white"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-red-400 text-center">{error}</p>}

              <div className="flex gap-2 justify-center">
                <button
                  onClick={() => {
                    setImgSrc("");
                    setFile(null);
                    setOffset({ x: 0, y: 0 });
                    setZoom(1);
                  }}
                  className="px-3 py-1.5 text-[10px] uppercase tracking-wider border border-neutral-700 hover:border-neutral-500"
                >
                  Pick another
                </button>
                <button
                  onClick={saveCrop}
                  disabled={saving}
                  className="px-4 py-1.5 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Avatar"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}