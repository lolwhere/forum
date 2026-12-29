export function SiteBackground() {
  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 overflow-hidden bg-black pointer-events-none select-none"
    >
      {/* Subtle moving dot grid */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            "radial-gradient(circle, #ffffff 1px, transparent 1px)",
          backgroundSize: "36px 36px",
          animation: "hawpaGridDrift 32s linear infinite",
        }}
      />

      {/* Soft radial halo behind logo */}
      <div
        className="absolute left-1/2 top-1/2 w-[950px] h-[950px] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-[0.10]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.8) 0%, rgba(255,255,255,0) 68%)",
        }}
      />

      {/* Exact Hawpa image floating in center */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[620px] h-[620px] max-w-[92vw] max-h-[92vw] opacity-[0.35] flex items-center justify-center">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/hawpa-logo.png"
          alt=""
          draggable={false}
          className="w-full h-full object-contain"
          style={{
            animation:
              "hawpaSlowSpin 120s linear infinite, hawpaSoftPulse 10s ease-in-out infinite",
          }}
        />
      </div>

      {/* Counter-rotating faint outer dashed ring */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[780px] h-[780px] max-w-[120vw] max-h-[120vw] opacity-[0.06]">
        <svg
          viewBox="0 0 500 500"
          className="w-full h-full"
          style={{ animation: "hawpaReverseSpin 160s linear infinite" }}
        >
          <circle
            cx="250"
            cy="250"
            r="244"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeDasharray="8 12"
          />
        </svg>
      </div>

      <style>{`
        @keyframes hawpaSlowSpin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes hawpaReverseSpin {
          from { transform: rotate(360deg); }
          to   { transform: rotate(0deg); }
        }
        @keyframes hawpaSoftPulse {
          0%, 100% { filter: drop-shadow(0 0 12px rgba(255,255,255,0.15)); }
          50%      { filter: drop-shadow(0 0 28px rgba(255,255,255,0.35)); }
        }
        @keyframes hawpaGridDrift {
          0%   { background-position: 0px 0px; }
          100% { background-position: 36px 36px; }
        }
        @media (prefers-reduced-motion: reduce) {
          * { animation: none !important; }
        }
      `}</style>
    </div>
  );
}