"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { loadPlayer, playerRequest, rememberPlayer, savePlayer, type Player } from "@/lib/player-api";
import { uploadProfilePicture } from "@/lib/profile-pic-upload";
import PasswordInput from "../components/PasswordInput";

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
  const [loginName, setLoginName] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [avatarSeed, setAvatarSeed] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const pictureInput = useRef<HTMLInputElement>(null);

  function initialize() {
    return loadPlayer()
      .then((current) => {
        setPlayer(current);
        setName(current.player_type === "anonymous" ? "" : current.player_name);
        setBio(current.bio ?? "");
        setImageUrl(current.profile_image_url ?? "");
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
      savePlayer(updated);
      setPlayer(updated);
      setName(updated.player_name);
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

  function submitLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const existing = await playerRequest<Player>("/players/login", {
        player_name: loginName.trim(),
        password: loginPassword,
      });
      rememberPlayer(existing);
      setPlayer(existing);
      setName(existing.player_name);
      setBio(existing.bio ?? "");
      setImageUrl(existing.profile_image_url ?? "");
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
    setImageUrl(updated.profile_image_url ?? "");
  }

  function submitImageUrl(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void run(async () => {
      const url = imageUrl.trim();
      if (!/^https?:\/\//i.test(url)) {
        throw new Error("Please enter an HTTP or HTTPS image URL.");
      }
      await saveImage(url);
    }, "Profile picture saved.");
  }

  return (
    <main className="mx-auto w-full max-w-xl space-y-6 p-4">
      <h1 className="text-3xl font-bold text-blue-700">
        {player && player.player_type !== "anonymous" && player.player_name
          ? `Profile for ${player.player_name}`
          : "Your Profile"}
      </h1>
      {loading && <p>Loading your profile...</p>}
      {error && <p role="alert" className="text-red-700">{error}</p>}
      {message && <p role="status"><span className="text-black">Last activity: </span><span className="text-green-700">{message}</span></p>}
      {!loading && !player && <button className={button} onClick={() => { setLoading(true); setError(""); void initialize(); }}>Try again</button>}
      {player && (
        <>
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Player name</h2>
            {player.player_type === "anonymous" ? (
              <p>Choose a name to save a bio and set a password.</p>
            ) : (
              <p>Game moves show your current name. Use your new name to restore your profile.</p>
            )}
            <form onSubmit={submitName} className="space-y-2">
              <label htmlFor="name" className="block font-medium">Name</label>
              <input id="name" className={input} value={name} onChange={(e) => setName(e.target.value)} maxLength={32} required />
              <button className={button} disabled={busy}>{player.player_type === "anonymous" ? "Set name" : "Save name"}</button>
            </form>
            {player.player_type === "anonymous" && (
              <form onSubmit={submitLogin} className="space-y-2 border-t border-gray-300 pt-4">
                <h3 className="font-semibold">Already have an account?</h3>
                <p>Restoring replaces this device&apos;s anonymous profile.</p>
                <label htmlFor="login-name" className="block font-medium">Player name</label>
                <input id="login-name" className={input} value={loginName} onChange={(e) => setLoginName(e.target.value)} autoComplete="username" required />
                <label htmlFor="login-password" className="block font-medium">Password</label>
                <PasswordInput id="login-password" className={input} value={loginPassword} onChange={(e) => setLoginPassword(e.target.value)} autoComplete="current-password" required />
                <button className={button} disabled={busy}>Restore profile</button>
              </form>
            )}
          </section>

          {player.player_type !== "anonymous" && (
            <>
              <section className="space-y-3 border-t border-gray-300 pt-4">
                <h2 className="text-xl font-semibold">Password</h2>
                <p>Set a password to restore your profile on another device.</p>
                <Link href="/profile/password" className={`${button} inline-block`}>
                  {player.has_password ? "Change Password" : "Set Password"}
                </Link>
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
            <button type="button" className={button} disabled={busy} onClick={() => pictureInput.current?.click()}>Upload a picture</button>
            <input ref={pictureInput} hidden type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={(event) => {
              const file = event.target.files?.[0];
              event.target.value = "";
              if (file) void run(async () => saveImage(await uploadProfilePicture(file)), "Profile picture saved.");
            }} />
            <p className="text-sm">JPEG, PNG, or WebP, up to 10 MB. Uploaded pictures are public.</p>
            <form onSubmit={submitImageUrl} className="space-y-2">
              <label htmlFor="image-url" className="block font-medium">Or enter an image URL</label>
              <input id="image-url" type="url" className={input} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://example.com/image.jpg" maxLength={2048} required />
              <button className={button} disabled={busy}>Set</button>
            </form>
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
