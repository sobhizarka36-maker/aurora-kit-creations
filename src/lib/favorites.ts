import { useCallback, useEffect, useState } from "react";
import type { AssetType } from "./types";

const STORAGE_KEY = "aurorakit:favorites";
const EVENT = "aurorakit:favorites-changed";

export interface FavoriteEntry {
  type: AssetType;
  id: string;
  title: string;
  addedAt: number;
}

function read(): FavoriteEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as FavoriteEntry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: FavoriteEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  window.dispatchEvent(new Event(EVENT));
}

export function toggleFavorite(entry: Omit<FavoriteEntry, "addedAt">) {
  const entries = read();
  const idx = entries.findIndex((e) => e.type === entry.type && e.id === entry.id);
  if (idx >= 0) entries.splice(idx, 1);
  else entries.unshift({ ...entry, addedAt: Date.now() });
  write(entries);
}

export function isFavoriteSync(type: AssetType, id: string) {
  return read().some((e) => e.type === type && e.id === id);
}

export function useFavorites() {
  const [favorites, setFavorites] = useState<FavoriteEntry[]>([]);

  useEffect(() => {
    setFavorites(read());
    const onChange = () => setFavorites(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  const isFavorite = useCallback(
    (type: AssetType, id: string) =>
      favorites.some((e) => e.type === type && e.id === id),
    [favorites],
  );

  const toggle = useCallback((entry: Omit<FavoriteEntry, "addedAt">) => {
    toggleFavorite(entry);
  }, []);

  return { favorites, isFavorite, toggle };
}
