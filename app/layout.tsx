import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  description: "Coming in January.. the EndWord game!",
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
            <Link href="/" className="text-xl font-semibold">
              EndWord
            </Link>
            <nav aria-label="Main navigation" className="flex items-center gap-4">
              <button type="button" disabled title="Archive is coming soon" className="cursor-not-allowed text-gray-500">
                Archive
              </button>
              <button type="button" disabled title="Profile is coming soon" className="cursor-not-allowed text-gray-500">
                Profile
              </button>
              <Link href="/help">Help</Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
