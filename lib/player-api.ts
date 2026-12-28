export type Player = {
  player_id: string;
  player_name: string;
  player_type: "anonymous" | "registered" | "premium";
  has_password: boolean;
  bio: string | null;
  profile_image_url: string | null;
};

const PLAYER_ID_KEY = "endword_player_id";

export async function playerRequest<T>(
  path: string,
  body: Record<string, string | null>,
): Promise<T> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("The player API is not configured. Set NEXT_PUBLIC_API_URL.");
  }
  const response = await fetch(`${apiUrl.replace(/\/$/, "")}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null);
    if (typeof data === "object" && data !== null && "error" in data) {
      const error = data.error;
      if (typeof error === "object" && error !== null && "message" in error &&
          typeof error.message === "string") {
        throw new Error(error.message);
      }
    }
    throw new Error(`Request failed (${response.status}). Please try again.`);
  }
  return response.json() as Promise<T>;
}

export async function loadPlayer(): Promise<Player> {
  let playerId = localStorage.getItem(PLAYER_ID_KEY);
  if (!playerId) {
    playerId = crypto.randomUUID();
    localStorage.setItem(PLAYER_ID_KEY, playerId);
  }
  return playerRequest<Player>("/players/register", { player_id: playerId });
}

export function rememberPlayer(player: Player): void {
  localStorage.setItem(PLAYER_ID_KEY, player.player_id);
}
