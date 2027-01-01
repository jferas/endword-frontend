"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import ProfileImage from "@/app/components/profile-image";

import {
  type Game,
  type GameMove,
  loadCompletedGames,
  loadCurrentGame,
  loadGameMoves,
} from "@/lib/player-api";

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; game: Game; moves: GameMove[] };

function profileViewerHref(
  name: string | null,
  isRegistered: boolean,
  gameId: number,
  backHref: "/" | "/archive",
) {
  if (!isRegistered || !name?.trim()) return undefined;
  const params = new URLSearchParams({ player_name: name, game: String(gameId) });
  if (backHref === "/archive") params.set("from", "archive");
  return `/profile-viewer?${params}`;
}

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
      <h2 className="text-center text-sm">Tap a player&apos;s profile image to see their details.</h2>
      {view.state === "loading" && <p role="status">Loading...</p>}
      {view.state === "error" && (
        <p role="alert" className="text-red-600">{view.message}</p>
      )}
      {view.state === "ready" && (
        <>
          <div className="flex w-full items-center gap-3">
            <p className="min-w-0 flex-1 break-words">
              Starting Word: <strong>{view.game.starting_word}</strong>
            </p>
            <p className="min-w-0 break-words text-right">
              {view.game.starting_player_name ?? "EndWord Server"}
            </p>
            <ProfileImage
              name={view.game.starting_player_name === null
                ? "EndWord Server"
                : view.game.starting_player_is_registered ? view.game.starting_player_name : null}
              href={profileViewerHref(
                view.game.starting_player_name,
                view.game.starting_player_is_registered,
                view.game.game_id,
                backHref,
              )}
              imageUrl={view.game.starting_player_is_registered
                ? view.game.starting_player_profile_image_url
                : null}
            />
          </div>
          {view.moves.length > 0 && (
            <ol className="max-h-[60vh] w-full divide-y divide-gray-200 overflow-y-auto rounded border border-gray-300">
              {view.moves.map((move) => (
                <li key={move.move_id} className="flex items-center gap-3 px-3 py-2">
                  <span className="w-8 shrink-0 text-right tabular-nums">{move.version}</span>
                  <span className="min-w-0 flex-1 break-all font-semibold">{move.new_word}</span>
                  <span className="min-w-0 break-all text-right">{move.player_name}</span>
                  <ProfileImage
                    name={move.player_is_registered ? move.player_name : null}
                    imageUrl={move.player_is_registered ? move.profile_image_url : null}
                    href={profileViewerHref(
                      move.player_name,
                      move.player_is_registered,
                      view.game.game_id,
                      backHref,
                    )}
                  />
                </li>
              ))}
            </ol>
          )}
        </>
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
