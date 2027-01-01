"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { type Game, loadCompletedGames, loadCurrentGame } from "@/lib/player-api";
import ProfileImage from "@/app/components/profile-image";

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
      <h1 className="text-center text-2xl font-semibold">Archive of Played Games</h1>
      <h2 className="text-center text-sm">Tap a game to see its move history.</h2>
      {view.state === "loading" && <p role="status">Loading...</p>}
      {view.state === "error" && (
        <p role="alert" className="text-red-600">{view.message}</p>
      )}
      {view.state === "ready" &&
        (view.games.length === 0 ? (
          <p>No completed games yet.</p>
        ) : (
          <div className="w-full text-sm">
            <ul className="flex max-h-[60vh] flex-col gap-2 overflow-y-auto">
              {view.games.map((game) => (
                <li key={game.game_id}>
                  <Link
                    href={`/game-history?game=${game.game_id}&from=archive`}
                    className="flex items-center gap-3 rounded border border-gray-300 px-3 py-2 hover:bg-gray-100 hover:text-black"
                  >
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex justify-between gap-3">
                        <span>{game.move_count} moves in Game {game.game_id}</span>
                        <span className="break-all text-right">{game.winner_name}</span>
                      </div>
                      <div className="flex justify-between gap-3 font-semibold">
                        <span className="break-all">{game.starting_word}</span>
                        <span className="break-all text-right">{game.current_word}</span>
                      </div>
                    </div>
                    <ProfileImage name={game.winner_name} imageUrl={game.winner_profile_image_url} />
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
