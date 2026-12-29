"use client";

import { useEffect, useRef, useState } from "react";

export function MusicBar() {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [collapsed, setCollapsed] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;

    function unlock() {
      if (started) return;
      setStarted(true);
      const el = audioRef.current;
      if (!el) return;
      el.play()
        .then(() => setPlaying(true))
        .catch(() => setPlaying(false));
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    }

    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });

    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
    };
  }, [started, volume]);

  function togglePlay() {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
    } else {
      audio.play().then(() => setPlaying(true)).catch(() => {});
    }
  }

  function onVolume(e: React.ChangeEvent<HTMLInputElement>) {
    const v = parseFloat(e.target.value);
    setVolume(v);
    if (audioRef.current) audioRef.current.volume = v;
  }

  return (
    <>
      <audio ref={audioRef} src="/bg-music.mp3" loop preload="auto" />

      <div className="fixed bottom-3 right-3 z-50 border border-neutral-800 bg-neutral-950/95 backdrop-blur px-3 py-2 text-[10px] uppercase tracking-wider text-neutral-300 shadow-lg">
        {collapsed ? (
          <button
            onClick={() => setCollapsed(false)}
            className="font-bold text-white hover:text-neutral-300"
            title="Show player"
          >
            ♪ Music
          </button>
        ) : (
          <div className="flex items-center gap-3">
            <button
              onClick={togglePlay}
              className="px-2 py-1 font-bold bg-white text-black hover:bg-neutral-300 transition"
              title={playing ? "Pause" : "Play"}
            >
              {playing ? "❚❚" : "▶"}
            </button>

            <span className="text-white font-bold hidden sm:inline">
              HAWPA RADIO
            </span>

            <input
              type="range"
              min={0}
              max={1}
              step={0.01}
              value={volume}
              onChange={onVolume}
              className="w-16 accent-white cursor-pointer"
              title="Volume"
            />

            <button
              onClick={() => setCollapsed(true)}
              className="text-neutral-500 hover:text-white"
              title="Collapse"
            >
              —
            </button>
          </div>
        )}
      </div>
    </>
  );
}