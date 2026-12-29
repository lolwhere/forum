import Link from "next/link";

export default function MembershipPage() {
  return (
    <div className="min-h-[65vh] flex items-center justify-center">
      <div className="w-full max-w-md border border-neutral-800 bg-neutral-950 p-6 space-y-4 text-xs">
        <div className="border-b border-neutral-800 pb-3">
          <h1 className="text-lg font-black uppercase tracking-wider text-white">
            » Official Membership
          </h1>
          <p className="text-[11px] text-neutral-400 mt-1">
            Handled privately through Operator on Telegram.
          </p>
        </div>

        <p className="text-neutral-300 leading-relaxed">
          No personal information is collected on this website. To register as
          a member, contact Operator on Telegram to confirm and get your account
          details.
        </p>

        <div className="border border-neutral-800 bg-black p-4 text-center space-y-3">
          <div className="text-[10px] uppercase tracking-wider text-neutral-500">
            Operator Telegram
          </div>
          <div className="text-lg font-black text-white tracking-wider">
            @vloeec
          </div>
          <a
            href="https://t.me/vloeec"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block w-full py-2 text-xs font-bold uppercase tracking-wider bg-white text-black hover:bg-neutral-300 transition"
          >
            Message @vloeec on Telegram
          </a>
        </div>

        <div className="pt-2 text-center">
          <Link href="/" className="text-neutral-500 hover:text-white underline">
            ← Back to forum
          </Link>
        </div>
      </div>
    </div>
  );
}