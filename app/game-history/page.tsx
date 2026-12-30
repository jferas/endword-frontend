"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import {
  type Game,
  type GameMove,
  loadCompletedGames,
  loadCurrentGame,
  loadGameMoves,
  SYSTEM_PLAYER_NAME,
} from "@/lib/player-api";

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; game: Game; moves: GameMove[] };

// Without a game ID, shows the current game.
async function findGame(gameId: number | null): Promise<Game> {
  const current = await loadCurrentGame();
  if (gameId === null || current.game_id === gameId) return current;
  const game = (await loadCompletedGames()).find((past) => past.game_id === gameId);
  if (!game) throw new Error("That game's history is not available.");
  return game;
}

function GameHistory({ gameId, backHref }: { gameId: number | null; backHref: "/" | "/archive" }) {
  const [view, setView] = useState<View>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const game = await findGame(gameId);
        const moves = await loadGameMoves(game.game_id);
        if (!cancelled) {
          // The backend lists newest first.
          setView({ state: "ready", game, moves: moves.reverse() });
        }
      } catch (error) {
        if (!cancelled) {
          setView({
            state: "error",
            message: error instanceof Error ? error.message : "Unable to load the game history.",
          });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [gameId]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 p-4">
      <h1 className="text-center text-2xl font-semibold">
        Game History{view.state === "ready" && `, Game: ${view.game.game_id}`}
      </h1>
      {view.state === "loading" && <p role="status">Loading...</p>}
      {view.state === "error" && (
        <p role="alert" className="text-red-600">{view.message}</p>
      )}
      {view.state === "ready" && (
        <ol className="max-h-[60vh] w-full divide-y divide-gray-200 overflow-y-auto rounded border border-gray-300">
          {[
            {
              key: "start",
              number: 0,
              player: view.game.starting_player_name ?? SYSTEM_PLAYER_NAME,
              word: view.game.starting_word,
            },
            ...view.moves.map((move) => ({
              key: move.move_id,
              number: move.version,
              player: move.player_name,
              word: move.new_word,
            })),
          ].map((entry) => (
            <li key={entry.key} className="flex justify-between gap-4 px-3 py-2">
              <span className="flex min-w-0 items-baseline gap-3">
                <span className="w-8 shrink-0 text-right tabular-nums">{entry.number}</span>
                <span className="break-all">{entry.player}</span>
              </span>
              <span className="font-semibold break-all">{entry.word}</span>
            </li>
          ))}
        </ol>
      )}
      <Link
        href={backHref}
        className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
      >
        Back
      </Link>
    </main>
  );
}

function RequestedGameHistory() {
  const searchParams = useSearchParams();
  const gameId = Number(searchParams.get("game")) || null;
  const backHref = searchParams.get("from") === "archive" ? "/archive" : "/";
  return <GameHistory key={gameId} gameId={gameId} backHref={backHref} />;
}

export default function GameHistoryPage() {
  return (
    <Suspense>
      <RequestedGameHistory />
    </Suspense>
  );
}
