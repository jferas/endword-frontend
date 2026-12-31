import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import GameModeLink from "./components/game-mode-link";
import TitleLink from "./components/title-link";
import AdminLink from "./components/admin-link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EndWord",
  description: "EndWord .. The game where the last word wins.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <header className="bg-white p-4 shadow">
          <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
            <TitleLink />
            <nav aria-label="Main navigation" className="flex items-center gap-4">
              <AdminLink />
              <GameModeLink href="/archive" label="Archive" />
              <GameModeLink href="/profile" label="Profile" />
              <Link href="/help">Help</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
