"use client";

import { type FormEvent, useEffect, useState } from "react";

import { type Game, type MoveResponse, playerRequest } from "@/lib/player-api";

const STARTING_WORD_PATTERN = /^[a-z]{3,4}$/i;

function secondsUntil(time: number): number {
  return Math.max(Math.ceil((time - Date.now()) / 1000), 0);
}

export default function WinnerScreen({
  gameId,
  winningWord,
  moveCount,
  playerId,
  revealAt,
  expiresAt,
  onDone,
}: {
  gameId: number;
  winningWord: string;
  moveCount: number;
  playerId: string;
  revealAt: number;
  expiresAt: number;
  onDone: (game?: Game) => void;
}) {
  const [choosing, setChoosing] = useState(false);
  const [word, setWord] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(() => secondsUntil(expiresAt));

  // Absolute times, so visiting Help or Profile does not restart the countdown.
  useEffect(() => {
    const reveal = window.setTimeout(() => setChoosing(true), revealAt - Date.now());
    const expire = window.setTimeout(() => onDone(), expiresAt - Date.now());
    const tick = window.setInterval(() => setSecondsLeft(secondsUntil(expiresAt)), 250);
    return () => {
      window.clearTimeout(reveal);
      window.clearTimeout(expire);
      window.clearInterval(tick);
    };
  }, [revealAt, expiresAt, onDone]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      const response = await playerRequest<MoveResponse>("/game/next-word", {
        player_id: playerId,
        starting_word: word.trim(),
      });
      if (!response.accepted) {
        setError(response.message);
        setSubmitting(false);
        return;
      }
      onDone(response.game);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to submit the word.");
      setSubmitting(false);
    }
  }

  if (!choosing) {
    return (
      <>
        <div className="winner-fireworks" aria-hidden="true">
          <span className="winner-firework" />
          <span className="winner-firework" />
          <span className="winner-firework" />
          <span className="winner-firework" />
          <span className="winner-firework" />
        </div>
        <div role="status" className="flex flex-col items-center gap-3">
          <p className="text-3xl font-bold sm:text-4xl">
            You are the winner of EndWord Game #{gameId}!
          </p>
          <p className="text-lg font-semibold">Your winning word was <strong>{winningWord}</strong>.</p>
          <p className="text-lg font-semibold">You won in {moveCount} moves.</p>
        </div>
      </>
    );
  }

  return (
    <form className="flex flex-col items-center gap-3" onSubmit={submit}>
      <label htmlFor="starting-word" className="font-semibold">
        As the winner, you get to select the starting word (3 or 4 letters) for the next game
      </label>
      <input
        id="starting-word"
        className="rounded border border-gray-400 px-3 py-2 text-center text-2xl"
        value={word}
        onChange={(event) => setWord(event.target.value)}
        maxLength={4}
        autoFocus
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className="rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          disabled={submitting || !STARTING_WORD_PATTERN.test(word.trim())}
        >
          Submit
        </button>
        <p role="timer" className="text-2xl font-bold tabular-nums">
          {secondsLeft} seconds left
        </p>
      </div>
    </form>
  );
}
