import { useEffect, useState } from "react";
import type { RecentlyViewedItem } from "./types";

const STORAGE_KEY = "aurorakit:recently-viewed";
const EVENT = "aurorakit:recently-viewed-changed";
const MAX_ITEMS = 20;

function read(): RecentlyViewedItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as RecentlyViewedItem[]) : [];
  } catch {
    return [];
  }
}

export function trackView(item: Omit<RecentlyViewedItem, "timestamp">) {
  const items = read().filter(
    (i) => !(i.assetId === item.assetId && i.assetType === item.assetType),
  );
  items.unshift({ ...item, timestamp: Date.now() });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(0, MAX_ITEMS)));
  window.dispatchEvent(new Event(EVENT));
}

export function useRecentlyViewed() {
  const [items, setItems] = useState<RecentlyViewedItem[]>([]);

  useEffect(() => {
    setItems(read());
    const onChange = () => setItems(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  return items;
}
