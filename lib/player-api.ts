export type Player = {
  player_id: string;
  player_name: string;
  player_type: "anonymous" | "registered" | "premium";
  has_password: boolean;
  bio: string | null;
  profile_image_url: string | null;
};

export type ProfileInfo = {
  player_name: string;
  profile_image: string | null;
  bio: string | null;
};

export type Game = {
  game_id: number;
  status: "active" | "awaiting_next_word" | "completed";
  starting_word: string;
  starting_player_name: string | null;
  starting_player_profile_image_url: string | null;
  starting_player_is_registered: boolean;
  current_word: string;
  last_player_name: string | null;
  winner_name: string | null;
  winner_profile_image_url: string | null;
  version: number;
  move_count: number;
  successor_count?: number;
  // Relative to the player whose ID was sent with the request.
  is_last_player: boolean;
  is_winner: boolean;
};

export type CurrentGame = Game & { successor_count: number };

export type GameMove = {
  move_id: string;
  game_id: number;
  player_name: string;
  profile_image_url: string | null;
  player_is_registered: boolean;
  new_word: string;
  version: number;
};

// Shown where a word was chosen by the game rather than a player.
export const SYSTEM_PLAYER_NAME = "EndWord Server";

export type MoveResponse = {
  accepted: boolean;
  reason?: "invalid_word" | "illegal_extension" | "previous_player" | "daily_limit_exceeded" | "game_not_active" | null;
  message: string;
  game: Game;
};

const PLAYER_ID_KEY = "endword_player_id";

export class ApiRequestError extends Error {
  constructor(message: string, public readonly status: number) {
    super(message);
  }
}

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) {
    throw new Error("The player API is not configured. Set NEXT_PUBLIC_API_URL.");
  }
  const response = await fetch(`${apiUrl.replace(/\/$/, "")}${path}`, init);
  if (!response.ok) {
    const data: unknown = await response.json().catch(() => null);
    if (typeof data === "object" && data !== null && "error" in data) {
      const error = data.error;
      if (typeof error === "object" && error !== null && "message" in error &&
          typeof error.message === "string") {
        throw new ApiRequestError(error.message, response.status);
      }
    }
    throw new ApiRequestError(`Request failed (${response.status}). Please try again.`, response.status);
  }
  return response.json() as Promise<T>;
}

export function playerRequest<T>(
  path: string,
  body: Record<string, string | number | null>,
): Promise<T> {
  return apiRequest<T>(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export function loadCurrentGame(playerId?: string): Promise<CurrentGame> {
  return apiRequest<CurrentGame>("/game/current", {
    cache: "no-store",
    headers: playerId ? { "X-Player-ID": playerId } : undefined,
  });
}

export type Hint = { text: string };

export function loadHints(currentWord: string): Promise<Hint[]> {
  const params = new URLSearchParams({ current_word: currentWord });
  return apiRequest<Hint[]>(`/game/get_hints?${params}`, { cache: "no-store" });
}

export function loadGameMoves(gameId: number): Promise<GameMove[]> {
  return apiRequest<GameMove[]>(`/game/moves?game_id=${gameId}`, { cache: "no-store" });
}

// Completed games only, newest first.
export function loadCompletedGames(): Promise<Game[]> {
  return apiRequest<Game[]>("/game/history", { cache: "no-store" });
}

export function loadProfileInfo(playerName: string): Promise<ProfileInfo> {
  const params = new URLSearchParams({ player_name: playerName });
  return apiRequest<ProfileInfo>(`/players/profile_info_by_name?${params}`, { cache: "no-store" });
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

// Stores every response field as "endword_<field>"; null fields are removed.
export function savePlayer(player: Player): void {
  for (const [field, value] of Object.entries(player)) {
    const key = field === "player_id" ? PLAYER_ID_KEY : `endword_${field}`;
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, String(value));
    }
  }
}
