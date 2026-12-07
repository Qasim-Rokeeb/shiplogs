import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/nav";
import { GITHUB_REPO_URL } from "@/lib/site";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ShipLogs — Turn tutorial watchers into shipped builders",
  description:
    "An open-source 30-day builder accountability and cohort tracker. Ship in public with Supabase.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: {
    title: "ShipLogs — 30-Day Builder Accountability",
    description:
      "Turn tutorial watchers into shipped builders in 30 days. Public ship logs, cohort leaderboards, and a built-in playbook.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "ShipLogs — 30-Day Builder Accountability",
    description:
      "Turn tutorial watchers into shipped builders in 30 days. Built with Next.js + Supabase.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`}>
      <body className="min-h-screen bg-canvas text-ink antialiased">
        <Nav />
        <main className="min-h-[calc(100vh-64px)]">{children}</main>
        <footer className="border-t border-border py-10">
          <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-sm text-ink-muted sm:flex-row sm:px-6">
            <p className="font-mono text-xs tracking-wide">
              <span className="text-accent">●</span> SHIPLOGS — built with Next.js + Supabase
            </p>
            <div className="flex items-center gap-5">
              <a href="/playbook" className="hover:text-ink transition">Playbook</a>
              <a
                href={GITHUB_REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink transition"
              >
                GitHub
              </a>
              <a
                href="https://supabase.com"
                target="_blank"
                rel="noreferrer"
                className="hover:text-ink transition"
              >
                Supabase
              </a>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
