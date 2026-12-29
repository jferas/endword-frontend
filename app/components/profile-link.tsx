"use client";

import Link from "next/link";

import { useGameMode } from "@/lib/game-mode";

export default function ProfileLink() {
  if (useGameMode()) {
    return <Link href="/profile">Profile</Link>;
  }

  return (
    <button type="button" disabled title="Profile is coming soon" className="cursor-not-allowed text-gray-500">
      Profile
    </button>
  );
}
