"use client";

import { useSyncExternalStore } from "react";
import type { Item } from "./types";

const KEY = "digest:bookmarks";
const EMPTY: Item[] = [];
const listeners = new Set<() => void>();

let cache: Item[] | null = null;

function read(): Item[] {
  if (cache) return cache;
  try {
    cache = JSON.parse(localStorage.getItem(KEY) ?? "[]") as Item[];
  } catch {
    cache = [];
  }
  return cache;
}

function write(next: Item[]) {
  cache = next;
  localStorage.setItem(KEY, JSON.stringify(next));
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useBookmarks() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function toggleBookmark(item: Item) {
  const list = read();
  const exists = list.some((b) => b.url === item.url);
  write(exists ? list.filter((b) => b.url !== item.url) : [item, ...list]);
}
