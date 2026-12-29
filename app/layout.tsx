import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import ProfileLink from "./components/profile-link";
import TitleLink from "./components/title-link";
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
              <button type="button" disabled title="Archive is coming soon" className="cursor-not-allowed text-gray-500">
                Archive
              </button>
              <ProfileLink />
              <Link href="/help">Help</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
