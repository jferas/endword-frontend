"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ProfileImage from "@/app/components/profile-image";
import { loadAllPlayers, saveAdminToken, useAdminToken, type AdminPlayer } from "@/lib/admin-api";
import { ApiRequestError } from "@/lib/player-api";

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; players: AdminPlayer[] };

export default function AdminPlayersPage() {
  const token = useAdminToken();
  const router = useRouter();
  const [view, setView] = useState<View>({ state: "loading" });

  useEffect(() => {
    if (token === null) return;
    if (!token) {
      router.replace("/admin");
      return;
    }
    let cancelled = false;
    loadAllPlayers(token)
      .then((players) => {
        if (!cancelled) setView({ state: "ready", players });
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setView({
            state: "error",
            message: error instanceof Error ? error.message : "Unable to load players.",
          });
          if (error instanceof ApiRequestError && error.status === 401) saveAdminToken("");
        }
      });
    return () => { cancelled = true; };
  }, [token, router]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col gap-4 p-4">
      <h1 className="text-center text-3xl font-bold">All Players</h1>
      {token && view.state === "loading" && <p role="status">Loading players...</p>}
      {token && view.state === "error" && <p role="alert" className="text-red-600">{view.message}</p>}
      {token && view.state === "ready" && (
        view.players.length ? (
          <ul className="space-y-3">
            {view.players.map((player) => (
              <li key={player.player_id} className="rounded border border-gray-300 p-3">
                <div className="flex items-center gap-3">
                  <ProfileImage name={player.player_name} imageUrl={player.profile_image_url} />
                  <h2 className="min-w-0 break-all text-lg font-semibold">{player.player_name}</h2>
                </div>
                <dl className="mt-3 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm">
                  <dt>Player ID</dt><dd className="break-all">{player.player_id}</dd>
                  <dt>Type</dt><dd>{player.player_type}</dd>
                  <dt>Password set</dt><dd>{player.has_password ? "Yes" : "No"}</dd>
                  <dt>Premium</dt><dd>{player.is_premium ? "Yes" : "No"}</dd>
                  <dt>Bio</dt><dd className="break-words">{player.bio || "Not set"}</dd>
                  <dt>Image URL</dt><dd className="break-all">{player.profile_image_url || "Not set"}</dd>
                  <dt>Registered</dt><dd>{new Date(player.registration_date).toLocaleString()}</dd>
                  <dt>Plays today</dt><dd>{player.daily_plays}</dd>
                  <dt>Daily limit</dt><dd>{player.daily_play_limit ?? "Unlimited"}</dd>
                  <dt>Plays remaining</dt><dd>{player.plays_remaining ?? "Unlimited"}</dd>
                </dl>
              </li>
            ))}
          </ul>
        ) : <p>No players found.</p>
      )}
      <Link href="/admin" className="self-center rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Back</Link>
    </main>
  );
}
