"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { loadHints, type Hint } from "@/lib/player-api";

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; hints: Hint[] };

function Hints({ currentWord }: { currentWord: string }) {
  const [view, setView] = useState<View>({ state: "loading" });

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        if (!currentWord) throw new Error("A current word is required to get hints.");
        const hints = await loadHints(currentWord);
        if (!cancelled) setView({ state: "ready", hints });
      } catch (error) {
        if (!cancelled) setView({
          state: "error",
          message: error instanceof Error ? error.message : "Unable to load hints.",
        });
      }
    }
    void load();
    return () => { cancelled = true; };
  }, [currentWord]);

  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center gap-6 p-4 text-center">
      <h1 className="max-w-full break-words text-3xl font-bold">
        {currentWord ? `Hints for ${currentWord}` : "Hints"}
      </h1>
      {view.state === "loading" && <p role="status">Loading hints...</p>}
      {view.state === "error" && <p role="alert" className="text-red-600">{view.message}</p>}
      {view.state === "ready" && (
        view.hints.length
          ? view.hints.map((hint, index) => <p key={index}>{hint.text}</p>)
          : <p>No hints are available for this word.</p>
      )}
      <Link href="/" className="mt-auto rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">
        Back
      </Link>
    </main>
  );
}

function RequestedHints() {
  const currentWord = useSearchParams().get("current_word") ?? "";
  return <Hints key={currentWord} currentWord={currentWord} />;
}

export default function HintsPage() {
  return (
    <Suspense fallback={<p role="status" className="p-4 text-center">Loading hints...</p>}>
      <RequestedHints />
    </Suspense>
  );
}
