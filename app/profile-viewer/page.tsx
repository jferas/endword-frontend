"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import ProfileImage from "@/app/components/profile-image";
import { loadProfileInfo, type ProfileInfo } from "@/lib/player-api";

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; profile: ProfileInfo };

function ProfileViewer({ playerName, backHref }: { playerName: string; backHref: string }) {
  const [view, setView] = useState<View>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (!playerName.trim()) throw new Error("A player name is required to view a profile.");
        const profile = await loadProfileInfo(playerName);
        if (!cancelled) setView({ state: "ready", profile });
      } catch (error) {
        if (!cancelled) {
          setView({
            state: "error",
            message: error instanceof Error ? error.message : "Unable to load this profile.",
          });
        }
      }
    }
    void load();
    return () => {
      cancelled = true;
    };
  }, [playerName]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-6 p-4 text-center">
      {view.state === "loading" && <p role="status">Loading profile...</p>}
      {view.state === "error" && (
        <>
          <h1 className="text-3xl font-bold">Player Profile</h1>
          <p role="alert" className="text-red-600">{view.message}</p>
        </>
      )}
      {view.state === "ready" && (
        <>
          <h1 className="max-w-full break-words text-3xl font-bold">{view.profile.player_name}</h1>
          <ProfileImage name={view.profile.player_name} imageUrl={view.profile.profile_image} size={112} />
          <p className="max-w-full break-words">{view.profile.bio?.trim() || "Something clever coming soon!"}</p>
        </>
      )}
      <Link href={backHref} className="mt-auto rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
        Back
      </Link>
    </main>
  );
}

function RequestedProfileViewer() {
  const params = useSearchParams();
  const playerName = params.get("player_name") ?? "";
  const historyParams = new URLSearchParams();
  const game = params.get("game");
  if (game) historyParams.set("game", game);
  if (params.get("from") === "archive") historyParams.set("from", "archive");
  const backHref = `/game-history${historyParams.size ? `?${historyParams}` : ""}`;
  return <ProfileViewer key={playerName} playerName={playerName} backHref={backHref} />;
}

export default function ProfileViewerPage() {
  return (
    <Suspense fallback={<p role="status" className="p-4 text-center">Loading profile...</p>}>
      <RequestedProfileViewer />
    </Suspense>
  );
}
