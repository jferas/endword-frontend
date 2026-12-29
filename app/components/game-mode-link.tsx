"use client";

import Link from "next/link";

import { useGameMode } from "@/lib/game-mode";

// A header tab that is only usable in game mode.
export default function GameModeLink({ href, label }: { href: "/archive" | "/profile"; label: string }) {
  if (useGameMode()) {
    return <Link href={href}>{label}</Link>;
  }

  return (
    <button type="button" disabled title={`${label} is coming soon`} className="cursor-not-allowed text-gray-500">
      {label}
    </button>
  );
}
