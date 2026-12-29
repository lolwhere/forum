import Link from "next/link";

export default function RegisterPage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center">
      <div className="w-full max-w-md bg-neutral-950 border border-neutral-800 p-6 space-y-4 text-xs">
        <div className="border-b border-neutral-800 pb-3">
          <h1 className="text-lg font-black uppercase tracking-wider text-white">
            » Account Registration
          </h1>
          <p className="text-[11px] text-neutral-400 mt-1">
            Accounts are created manually by Operator.
          </p>
        </div>

        <p className="text-neutral-300 leading-relaxed">
          Public registration is closed. To get an account on Hawpa Forum,
          contact Operator directly on Telegram for verification.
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

        <p className="text-[11px] text-neutral-500">
          Once confirmed on Telegram, Operator will create your username and
          password and send them to you.
        </p>

        <div className="border-t border-neutral-800 pt-3 flex justify-between text-[11px]">
          <Link href="/login" className="text-white underline hover:text-neutral-300">
            Already have an account? Sign in
          </Link>
          <Link href="/" className="text-neutral-400 hover:text-white">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}