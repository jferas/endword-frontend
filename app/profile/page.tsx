"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { loadPlayer, playerRequest, rememberPlayer, type Player } from "@/lib/player-api";
import { uploadProfilePicture } from "@/lib/profile-pic-upload";

const button = "rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50";
const input = "w-full rounded border border-gray-400 bg-white px-3 py-2";
const avatarStyles = ["bears", "cats", "dogs", "bottts", "lorelei", "micah"];

export default function ProfilePage() {
  const [player, setPlayer] = useState<Player | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [password, setPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [avatarSeed, setAvatarSeed] = useState("");

  function initialize() {
    return loadPlayer()
      .then((current) => {
        setPlayer(current);
        setBio(current.bio ?? "");
        setAvatarSeed(crypto.randomUUID());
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

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await action();
      setMessage(success);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update your profile.");
    } finally {
      setBusy(false);
    }
  }

  function submitName(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!player) return;
    void run(async () => {
      const updated = await playerRequest<Player>("/players/set-name", {
        player_id: player.player_id,
        player_name: name.trim(),
      });
      setPlayer(updated);
      setName("");
    }, "Name saved.");
  }

  function submitBio(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!player) return;
    void run(async () => {
      const updated = await playerRequest<Player>("/players/set-bio", {
        player_id: player.player_id,
        bio,
      });
      setPlayer(updated);
      setBio(updated.bio ?? "");
    }, "Bio saved.");
  }

  function submitPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!player) return;
    void run(async () => {
      await playerRequest("/players/set-password", {
        player_id: player.player_id,
        password,
        current_password: player.has_password ? currentPassword : null,
      });
      setPlayer({ ...player, has_password: true });
      setPassword("");
      setCurrentPassword("");
    }, "Password saved.");
  }

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const existing = await playerRequest<Player>("/players/login", {
        player_name: loginName.trim(),
        password: loginPassword,
      });
      rememberPlayer(existing);
      setPlayer(existing);
      setBio(existing.bio ?? "");
      setLoginPassword("");
      setLoginName("");
    }, "Profile restored.");
  }

  async function saveImage(url: string | null) {
    if (!player) return;
    const updated = await playerRequest<Player>("/players/set-profile-image", {
      player_id: player.player_id,
      profile_image_url: url,
    });
    setPlayer(updated);
  }

  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-4">
      <h1 className="text-3xl font-bold text-blue-700">Your EndWord Profile</h1>
      {loading && <p>Loading your profile...</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {message && <p role="status" className="text-green-700">{message}</p>}
      {!loading && !player && <button className={button} onClick={() => { setLoading(true); setError(""); void initialize(); }}>Try again</button>}
      {player && (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Player name</h2>
            {player.player_type === "anonymous" ? (
              <>
                <p>Choose a name to save a bio and set a password. Names cannot be changed later.</p>
                <form onSubmit={submitName} className="space-y-2">
                  <label htmlFor="name" className="block font-medium">Name</label>
                  <input id="name" className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={32} required />
                  <button className={button} disabled={busy}>Set name</button>
                </form>
                <form onSubmit={submitLogin} className="space-y-2 border-t border-gray-300 pt-4">
                  <h3 className="font-semibold">Already have an account?</h3>
                  <p>Restoring replaces this device&apos;s anonymous profile.</p>
                  <label htmlFor="login-name" className="block font-medium">Player name</label>
                  <input id="login-name" className={input} value={loginName} onChange={(e) => setLoginName(e.target.value)} autoComplete="username" required />
                  <label htmlFor="login-password" className="block font-medium">Password</label>
                  <input id="login-password" type="password" className={input} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} autoComplete="current-password" required />
                  <button className={button} disabled={busy}>Restore profile</button>
                </form>
              </>
            ) : <p>{player.player_name}</p>}
          </section>

          {player.player_type !== "anonymous" && (
            <>
              <section className="space-y-3 border-t border-gray-300 pt-4">
                <h2 className="text-xl font-semibold">Password</h2>
                <p>Set a password to restore your profile on another device.</p>
                <form onSubmit={submitPassword} className="space-y-2">
                  {player.has_password && (
                    <>
                      <label htmlFor="current-password" className="block font-medium">Current password</label>
                      <input id="current-password" type="password" className={input} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} autoComplete="current-password" required />
                    </>
                  )}
                  <label htmlFor="password" className="block font-medium">{player.has_password ? "New password" : "Password"}</label>
                  <input id="password" type="password" className={input} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" minLength={8} maxLength={128} required />
                  <p className="text-sm">Use 8 to 128 characters.</p>
                  <button className={button} disabled={busy}>{player.has_password ? "Change password" : "Set password"}</button>
                </form>
              </section>
              <section className="space-y-3 border-t border-gray-300 pt-4">
                <h2 className="text-xl font-semibold">Bio line</h2>
                <form onSubmit={submitBio} className="space-y-2">
                  <label htmlFor="bio" className="block font-medium">Your bio (up to 140 characters)</label>
                  <input id="bio" className={input} value={bio} onChange={(e) => setBio(e.target.value)} maxLength={140} />
                  <button className={button} disabled={busy}>Save bio</button>
                </form>
              </section>
            </>
          )}

          <section className="space-y-3 border-t border-gray-300 pt-4">
            <h2 className="text-xl font-semibold">Profile picture</h2>
            {player.profile_image_url && (
              // External player-selected image URLs cannot use Next.js image optimization.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={player.profile_image_url} alt="Your profile" className="h-28 w-28 rounded-full object-cover" referrerPolicy="no-referrer" />
            )}
            <label htmlFor="picture" className="block font-medium">Upload a picture</label>
            <input id="picture" type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void run(async () => saveImage(await uploadProfilePicture(file)), "Profile picture saved.");
            }} />
            <p className="text-sm">JPEG, PNG, or WebP, up to 10 MB. Uploaded pictures are public.</p>
            {player.profile_image_url && <div><button type="button" className={button} disabled={busy} onClick={() => void run(() => saveImage(null), "Profile picture cleared.")}>Remove picture</button></div>}
            <h3 className="font-semibold">Or choose a DiceBear avatar</h3>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
              {avatarSeed && avatarStyles.map((style) => {
                const url = `https://api.dicebear.com/11.x/${style}/svg?seed=${avatarSeed}`;
                return (
                  <button key={style} type="button" disabled={busy} aria-label={`Choose ${style} avatar`} className="rounded border border-gray-300 bg-white p-2 hover:border-blue-600 disabled:opacity-50" onClick={() => void run(() => saveImage(url), "Avatar saved.")}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="aspect-square w-full" referrerPolicy="no-referrer" />
                  </button>
                );
              })}
            </div>
            <button type="button" className="rounded border border-blue-600 px-4 py-2 font-semibold text-blue-700 disabled:opacity-50" disabled={busy} onClick={() => setAvatarSeed(crypto.randomUUID())}>More avatars</button>
          </section>
        </>
      )}
      <Link href="/" className="inline-block rounded bg-blue-600 px-4 py-2 font-semibold text-white hover:bg-blue-700">Back</Link>
    </main>
  );
}
