"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { loadPlayer, playerRequest, type Player } from "@/lib/player-api";
import PasswordInput from "../../components/PasswordInput";

const button = "rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";
const input = "w-full rounded border border-gray-400 bg-white px-3 py-2";

export default function PasswordPage() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  function initialize() {
    return loadPlayer()
      .then((current) => {
        setPlayer(current);
        setError("");
      })
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Unable to load your profile.");
      })
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    void initialize();
  }, []);

  async function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!player || player.player_type === "anonymous") return;
    setError("");
    setMessage("");
    if (password !== confirmation) {
      setError("The new password and confirmation do not match.");
      return;
    }

    setBusy(true);
    try {
      await playerRequest("/players/set-password", {
        player_id: player.player_id,
        password,
        current_password: player.has_password ? currentPassword : null,
      });
      setPlayer({ ...player, has_password: true });
      setCurrentPassword("");
      setPassword("");
      setConfirmation("");
      setMessage("Password saved.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save your password.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-4">
      <h1 className="text-2xl font-semibold">
        {player?.has_password ? "Change Password" : "Set Password"}
      </h1>
      {loading && <p>Loading your profile...</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {message && <p role="status" className="text-green-700">{message}</p>}
      {!loading && !player && <button className={button} onClick={() => { setLoading(true); setError(""); void initialize(); }}>Try again</button>}
      {player?.player_type === "anonymous" && <p>Choose a player name in your profile before setting a password.</p>}
      {player && player.player_type !== "anonymous" && (
        <form onSubmit={submitPassword} className="space-y-2">
          {player.has_password && (
            <>
              <label htmlFor="current-password" className="block font-medium">Current password</label>
              <PasswordInput id="current-password" className={input} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" maxLength={128} required />
            </>
          )}
          <label htmlFor="password" className="block font-medium">New password</label>
          <PasswordInput id="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required />
          <label htmlFor="confirmation" className="block font-medium">Confirm new password</label>
          <PasswordInput id="confirmation" className={input} value={confirmation} onChange={(e) => setConfirmation(e.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required />
          <p className="text-sm">Use 8 to 128 characters.</p>
          <button className={button} disabled={busy}>{busy ? "Saving..." : "Save password"}</button>
        </form>
      )}
      <Link href="/profile" className={`${button} inline-block`}>Back to Profile</Link>
    </main>
  );
}
