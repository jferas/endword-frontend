"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import PasswordInput from "@/app/components/PasswordInput";
import { checkAdmin, loginAdmin, saveAdminToken, useAdminToken } from "@/lib/admin-api";
import { ApiRequestError } from "@/lib/player-api";

const button = "rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:opacity-50";

export default function AdminPage() {
  const token = useAdminToken();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [verifiedToken, setVerifiedToken] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    if (!token) return;
    let cancelled = false;
    checkAdmin(token)
      .then(() => {
        if (!cancelled) setVerifiedToken(token);
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setError(error instanceof Error ? error.message : "Unable to verify admin login.");
          if (error instanceof ApiRequestError && error.status === 401) saveAdminToken("");
        }
      });
    return () => { cancelled = true; };
  }, [token, retry]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const result = await loginAdmin(password);
      saveAdminToken(result.token);
      setPassword("");
    } catch (error) {
      setError(error instanceof Error ? error.message : "Unable to log in as admin.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-xl flex-col items-center gap-6 p-4">
      <h1 className="text-3xl font-bold">Admin</h1>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {token === null ? (
        <p role="status">Checking admin login...</p>
      ) : !token ? (
        <form onSubmit={submit} className="flex w-full flex-col gap-3">
          <label htmlFor="admin-password">Admin password</label>
          <PasswordInput
            id="admin-password"
            className="w-full rounded border border-gray-400 bg-white px-3 py-2"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            maxLength={256}
            required
            disabled={busy}
          />
          <button type="submit" className={button} disabled={busy || !password}>
            {busy ? "Logging in..." : "Log in"}
          </button>
        </form>
      ) : verifiedToken === token ? (
        <Link href="/admin/players" className={button}>All Players</Link>
      ) : error ? (
        <button className={button} onClick={() => { setError(""); setRetry((value) => value + 1); }}>Try again</button>
      ) : (
        <p role="status">Checking admin login...</p>
      )}
    </main>
  );
}
