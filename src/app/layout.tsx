import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import { Nav } from "@/components/Nav";
import { Heartbeat } from "@/components/Heartbeat";
import { SiteBackground } from "@/components/SiteBackground";
import { MusicBar } from "@/components/MusicBar";

export const metadata: Metadata = {
  title: "hawpa forum",
  description: "forum",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="bg-black text-neutral-100 min-h-screen antialiased selection:bg-white selection:text-black relative">
        <Providers>
          <SiteBackground />
          <Heartbeat />
          <div className="relative z-10">
            <Nav />
            <main className="px-3 sm:px-5 py-5 max-w-7xl mx-auto">
              {children}
            </main>
          </div>
          <MusicBar />
        </Providers>
      </body>
    </html>
  );
}