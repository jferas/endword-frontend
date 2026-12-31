"use client";

import { useSyncExternalStore } from "react";
import { apiRequest, type Player } from "@/lib/player-api";

const TOKEN_KEY = "endword_admin_token";
const TOKEN_EVENT = "endword-admin-token-change";

export type AdminPlayer = Player & {
  is_premium: boolean;
  daily_plays: number;
  daily_play_limit: number | null;
  plays_remaining: number | null;
  registration_date: string;
};

export function saveAdminToken(token: string): void {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
  window.dispatchEvent(new Event(TOKEN_EVENT));
}

function subscribe(listener: () => void) {
  window.addEventListener("storage", listener);
  window.addEventListener(TOKEN_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(TOKEN_EVENT, listener);
  };
}

export function useAdminToken(): string | null {
  return useSyncExternalStore(subscribe, () => localStorage.getItem(TOKEN_KEY) ?? "", () => null);
}

export function loginAdmin(password: string) {
  return apiRequest<{ token: string; expires_at: number }>("/admin/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
}

function adminRequest<T>(path: string, token: string): Promise<T> {
  return apiRequest<T>(path, { cache: "no-store", headers: { "X-Admin-Token": token } });
}

export function checkAdmin(token: string) {
  return adminRequest<{ admin: boolean }>("/admin/check", token);
}

export function loadAllPlayers(token: string) {
  return adminRequest<AdminPlayer[]>("/admin/all_players", token);
}
