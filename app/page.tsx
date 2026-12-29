"use client";

import GameBoard from "@/app/components/game";
import { useGameMode } from "@/lib/game-mode";

export default function Home() {
  if (useGameMode()) {
    return <GameBoard />;
  }

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-3xl font-semibold sm:text-4xl">
        Coming in January.. the EndWord game!
      </h1>
      <p>Tap <strong>Help</strong> to get an idea of what&apos;s coming.</p>
    </main>
  );
}
