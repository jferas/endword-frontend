"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { type Game, loadCompletedGames, loadCurrentGame } from "@/lib/player-api";

const ROW_CLASS = "grid grid-cols-[3rem_1fr_1fr_1fr] gap-2 px-3 py-2";

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; games: Game[] };

// A won game is only moved to the backend's history once the next one starts.
async function findCompletedGames(): Promise<Game[]> {
  const current = await loadCurrentGame();
  const past = await loadCompletedGames();
  if (current.status === "active") return past;
  return [current, ...past.filter((game) => game.game_id !== current.game_id)];
}

export default function ArchivePage() {
  const [view, setView] = useState<View>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const games = await findCompletedGames();
        if (!cancelled) setView({ state: "ready", games });
      } catch (error) {
        if (!cancelled) {
          setView({
            state: "error",
            message: error instanceof Error ? error.message : "Unable to load the archive.",
          });
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-4 p-4">
      <h1 className="text-center text-2xl font-semibold">Archive</h1>
      {view.state === "loading" && <p role="status">Loading...</p>}
      {view.state === "error" && (
        <p role="alert" className="text-red-600">{view.message}</p>
      )}
      {view.state === "ready" &&
        (view.games.length === 0 ? (
          <p>No completed games yet.</p>
        ) : (
          <div className="w-full text-sm">
            <div className={`${ROW_CLASS} font-semibold`}>
              <span>Game</span>
              <span>Winner</span>
              <span>Start</span>
              <span>End</span>
            </div>
            <ul className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
              {view.games.map((game) => (
                <li key={game.game_id}>
                  <Link
                    href={`/game-history?game=${game.game_id}&from=archive`}
                    className={`${ROW_CLASS} rounded border border-gray-300 hover:bg-gray-100 hover:text-black`}
                  >
                    <span>{game.game_id}</span>
                    <span className="break-all">{game.winner_name}</span>
                    <span className="break-all">{game.starting_word}</span>
                    <span className="break-all">{game.current_word}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      <Link
        href="/"
        className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700"
      >
        Back
      </Link>
    </main>
  );
}
