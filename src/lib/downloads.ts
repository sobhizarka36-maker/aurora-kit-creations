import { useEffect, useState } from "react";
import type { AssetType } from "./types";

const STORAGE_KEY = "aurorakit:downloads";
const EVENT = "aurorakit:downloads-changed";
const MAX_ITEMS = 100;

export interface DownloadEntry {
  type: AssetType;
  id: string;
  title: string;
  format: string;
  downloadedAt: number;
}

function read(): DownloadEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as DownloadEntry[]) : [];
  } catch {
    return [];
  }
}

function write(entries: DownloadEntry[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  window.dispatchEvent(new Event(EVENT));
}

export function trackDownload(entry: Omit<DownloadEntry, "downloadedAt">) {
  write([{ ...entry, downloadedAt: Date.now() }, ...read()].slice(0, MAX_ITEMS));
}

export function clearDownloads() {
  write([]);
}

export function useDownloads() {
  const [downloads, setDownloads] = useState<DownloadEntry[]>([]);

  useEffect(() => {
    setDownloads(read());
    const onChange = () => setDownloads(read());
    window.addEventListener(EVENT, onChange);
    window.addEventListener("storage", onChange);
    return () => {
      window.removeEventListener(EVENT, onChange);
      window.removeEventListener("storage", onChange);
    };
  }, []);

  return downloads;
}

/** Trigger a browser download for in-memory content and record it. */
export function downloadBlob(
  blob: Blob,
  filename: string,
  entry: Omit<DownloadEntry, "downloadedAt">,
) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  trackDownload(entry);
}

export function downloadText(
  text: string,
  filename: string,
  entry: Omit<DownloadEntry, "downloadedAt">,
  mime = "text/plain;charset=utf-8",
) {
  downloadBlob(new Blob([text], { type: mime }), filename, entry);
}
