"use client";

import Link from "next/link";

import { tapTitle } from "@/lib/game-mode";

export default function TitleLink() {
  return (
    // touch-manipulation stops quick taps from zooming the page on phones.
    <Link href="/" className="touch-manipulation select-none text-xl font-semibold" onClick={tapTitle}>
      EndWord
    </Link>
  );
}
