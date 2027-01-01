"use client";

import Link from "next/link";
import { type FormEvent, useCallback, useEffect, useState } from "react";

import {
  type Game,
  loadCurrentGame,
  loadPlayer,
  type MoveResponse,
  type Player,
  playerRequest,
  savePlayer,
  SYSTEM_PLAYER_NAME,
} from "@/lib/player-api";

import WinnerScreen from "./winner";

const BUTTON_CLASS =
  "rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50";
const POLL_INTERVAL_MS = 2000;
const RESULT_DISPLAY_MS = 5000;
const LENGTH_ERROR_MS = 8000;
const WINNER_ANNOUNCEMENT_MS = 8000;
// Matches the backend's window for the winner to choose a word.
const WINNER_TIMEOUT_MS = 60 * 1000;
const HINT_DELAY_MS = 30 * 1000;
const HINT_MAX_SUCCESSORS = 5;
const HINT_INCORRECT_GUESSES = 2;

type Win = {
  gameId: number;
  winningWord: string;
  moveCount: number;
  revealAt: number;
  expiresAt: number;
};

type View =
  | { state: "loading" }
  | { state: "error"; message: string }
  | { state: "ready"; game: Game; playerId: string; playerName: string };

function possibleWordsHint(count: number): string {
  return count === 1 ? "There is 1 possible word" : `There are ${count} possible words`;
}

function gameRoundKey(game: Game): string {
  return `${game.game_id}:${game.version}:${game.current_word}`;
}

function HintButton({ game, incorrectGuesses }: { game: Game; incorrectGuesses: number }) {
  const [delayPassed, setDelayPassed] = useState(false);

  useEffect(() => {
    let elapsed = 0;
    let visibleSince = document.hidden ? null : Date.now();
    let timer: number | undefined;

    function update() {
      window.clearTimeout(timer);
      const now = Date.now();
      if (visibleSince !== null) elapsed += now - visibleSince;
      visibleSince = document.hidden ? null : now;
      if (elapsed > HINT_DELAY_MS) {
        setDelayPassed(true);
      } else if (visibleSince !== null) {
        timer = window.setTimeout(update, HINT_DELAY_MS - elapsed + 1);
      }
    }

    update();
    document.addEventListener("visibilitychange", update);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);

  if (game.status !== "active" || game.successor_count === undefined ||
      game.successor_count > HINT_MAX_SUCCESSORS ||
      (!delayPassed && incorrectGuesses < HINT_INCORRECT_GUESSES)) return null;

  const params = new URLSearchParams({ current_word: game.current_word });
  return <Link href={`/hints?${params}`} className={BUTTON_CLASS}>Need A Hint?</Link>;
}

function WordForm({
  game,
  playerId,
  onGameChange,
  onDone,
  onIncorrectGuess,
}: {
  game: Game;
  playerId: string;
  onGameChange: (game: Game) => void;
  onDone: () => void;
  onIncorrectGuess: () => void;
}) {
  const [word, setWord] = useState(game.current_word);
  const [message, setMessage] = useState("Remove 1 (optional), add 1–3 letters. Word must grow!");
  const [submitting, setSubmitting] = useState(false);
  const [answered, setAnswered] = useState(false);
  // Counts failed length checks so that each one restarts the error timer; 0 hides it.
  const [lengthError, setLengthError] = useState(0);

  useEffect(() => {
    if (!lengthError) return;
    const timer = window.setTimeout(() => setLengthError(0), LENGTH_ERROR_MS);
    return () => window.clearTimeout(timer);
  }, [lengthError]);

  useEffect(() => {
    if (!answered) return;
    const timer = window.setTimeout(onDone, RESULT_DISPLAY_MS);
    return () => window.clearTimeout(timer);
  }, [answered, onDone]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    const addedLetters = word.trim().length - game.current_word.length;
    if (addedLetters < 1 || addedLetters > 3) {
      setLengthError((count) => count + 1);
      onIncorrectGuess();
      return;
    }
    setLengthError(0);
    setSubmitting(true);
    try {
      const response = await playerRequest<MoveResponse>("/game/move", {
        player_id: playerId,
        proposed_word: word,
        expected_version: game.version,
      });
      onGameChange(response.game);
      if (!response.accepted && gameRoundKey(response.game) === gameRoundKey(game) &&
          (response.reason === "invalid_word" || response.reason === "illegal_extension")) {
        onIncorrectGuess();
      }
      setMessage(response.accepted ? "Submission Accepted" : response.message);
    } catch (error) {
      const latest = await loadCurrentGame(playerId).catch(() => null);
      if (latest && (latest.version !== game.version || latest.current_word !== game.current_word)) {
        onGameChange(latest);
        setMessage("The word changed before yours arrived. Here is the new one.");
      } else {
        setMessage(error instanceof Error ? error.message : "Unable to submit the word.");
      }
    } finally {
      setSubmitting(false);
      setAnswered(true);
    }
  }

  return (
    <form className="flex flex-col items-center gap-3" onSubmit={submit}>
      <input
        aria-label="Next word"
        className="rounded border border-gray-400 px-3 py-2 text-center text-2xl"
        value={word}
        onChange={(event) => setWord(event.target.value)}
        maxLength={64}
        disabled={answered}
        autoFocus
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
      />
      {lengthError ? (
        <p role="alert" className="text-sm font-semibold text-red-600">Your word must be 1 to 3 letters longer.</p>
      ) : (
        <p role="status" className="text-sm font-semibold">{message}</p>
      )}
      {game.successor_count !== undefined && (
        <p className="text-sm font-semibold">{possibleWordsHint(game.successor_count)} you could play.</p>
      )}
      <div className="flex items-center gap-3">
        <button
          type="submit"
          className={BUTTON_CLASS}
          disabled={submitting || answered || !word.trim()}
        >
          Submit
        </button>
        <button type="button" className={BUTTON_CLASS} disabled={submitting} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function GameBoard() {
  const [view, setView] = useState<View>({ state: "loading" });
  const [playing, setPlaying] = useState(false);
  const [incorrectGuesses, setIncorrectGuesses] = useState({ roundKey: "", count: 0 });
  const stopPlaying = useCallback(() => setPlaying(false), []);
  const [win, setWin] = useState<Win | null>(null);
  const finishWin = useCallback((game?: Game) => {
    setWin(null);
    if (game) {
      setView((current) => (current.state === "ready" ? { ...current, game } : current));
    }
  }, []);

  function updateGame(game: Game) {
    setView((current) => (current.state === "ready" ? {
      ...current,
      game: {
        ...game,
        successor_count: gameRoundKey(game) === gameRoundKey(current.game)
          ? game.successor_count ?? current.game.successor_count
          : game.successor_count,
      },
    } : current));
    if (game.status === "awaiting_next_word" && game.is_winner) {
      const now = Date.now();
      setPlaying(false);
      setWin({
        gameId: game.game_id,
        winningWord: game.current_word,
        moveCount: game.move_count,
        revealAt: now + WINNER_ANNOUNCEMENT_MS,
        expiresAt: now + WINNER_TIMEOUT_MS,
      });
    }
  }

  // Polls only while the page is visible and there is no word input or winner screen.
  useEffect(() => {
    if (playing || win) return;
    let cancelled = false;
    let busy = false;
    let timer: number | undefined;
    let player: Player | null = null;

    // Stops rescheduling while hidden; the visibilitychange listener restarts it.
    async function poll() {
      if (busy || document.hidden) return;
      busy = true;
      window.clearTimeout(timer);
      try {
        if (!player) {
          player = await loadPlayer();
          savePlayer(player);
        }
        const game = await loadCurrentGame(player.player_id);
        if (!cancelled) {
          setView({
            state: "ready",
            game,
            playerId: player.player_id,
            playerName: player.player_name,
          });
        }
      } catch (error) {
        if (!cancelled) {
          setView({
            state: "error",
            message: error instanceof Error ? error.message : "Unable to load the game.",
          });
        }
      }
      busy = false;
      if (!cancelled) timer = window.setTimeout(poll, POLL_INTERVAL_MS);
    }

    void poll();
    document.addEventListener("visibilitychange", poll);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", poll);
    };
  }, [playing, win]);

  if (win && view.state === "ready") {
    return (
      <main className="flex flex-1 flex-col items-center gap-4 px-6 py-10 text-center">
        <WinnerScreen {...win} playerId={view.playerId} onDone={finishWin} />
      </main>
    );
  }

  return (
    <main className={`flex flex-1 flex-col items-center px-6 pb-10 text-center ${playing ? "gap-2 pt-4" : "gap-4 pt-10"}`}>
      {view.state === "loading" && <p role="status" className="font-semibold">Loading...</p>}
      {view.state === "error" && (
        <p role="alert" className="font-semibold text-red-600">{view.message}</p>
      )}
      {view.state === "ready" &&
        (playing || view.game.status === "active" ? (
          <>
            <h1 className="text-xl font-semibold">
              {view.game.move_count === 0
                ? `Starting Word, Game: ${view.game.game_id}`
                : `Word: #${view.game.move_count}, Game: ${view.game.game_id}`}
            </h1>
            <p className="text-4xl font-bold break-all">{view.game.current_word}</p>
            <p className="text-sm font-semibold">
              <span className="font-normal">Played by:</span> {view.game.last_player_name ?? SYSTEM_PLAYER_NAME}
            </p>
            {playing ? (
              <WordForm
                game={view.game}
                playerId={view.playerId}
                onGameChange={updateGame}
                onDone={stopPlaying}
                onIncorrectGuess={() => {
                  const roundKey = gameRoundKey(view.game);
                  setIncorrectGuesses((current) => ({
                    roundKey,
                    count: current.roundKey === roundKey ? current.count + 1 : 1,
                  }));
                }}
              />
            ) : (
              <>
                {view.game.is_last_player ? (
                  <>
                    <p className="font-semibold">Awaiting Next Player</p>
                    {view.game.successor_count !== undefined && (
                      <p className="text-sm font-semibold">
                        {possibleWordsHint(view.game.successor_count)} that they could play.
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <button type="button" className={BUTTON_CLASS} onClick={() => setPlaying(true)}>
                      Play Next Word
                    </button>
                    <HintButton
                      key={gameRoundKey(view.game)}
                      game={view.game}
                      incorrectGuesses={incorrectGuesses.roundKey === gameRoundKey(view.game) ? incorrectGuesses.count : 0}
                    />
                    {view.game.successor_count !== undefined && (
                      <p className="text-sm font-semibold">{possibleWordsHint(view.game.successor_count)} that you could play.</p>
                    )}
                  </>
                )}
                <Link href="/game-history" className={BUTTON_CLASS}>
                  Show Game History
                </Link>
                <p className="text-sm font-semibold">
                  <span className="font-normal">Playing as:</span> {view.playerName}
                </p>
              </>
            )}
          </>
        ) : (
          <>
            <p className="text-xl font-semibold">Awaiting Next Game</p>
            {!view.game.is_winner && (
              <p className="break-all font-semibold">
                {view.game.winner_name} won with the word: <strong>{view.game.current_word}</strong>
              </p>
            )}
            <Link href={`/game-history?game=${view.game.game_id}`} className={BUTTON_CLASS}>
              Last Game History
            </Link>
          </>
        ))}
    </main>
  );
}
