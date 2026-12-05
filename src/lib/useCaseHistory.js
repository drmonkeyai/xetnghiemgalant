import { useEffect, useState } from "react";

export const HISTORY_LIMIT = 10;

function loadHistory(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved.slice(0, HISTORY_LIMIT) : [];
  } catch {
    return [];
  }
}

function createEntry(data) {
  const now = Date.now();
  return { id: now, time: now, ...data };
}

/** Danh sách tối đa 10 ca gần nhất, lưu trong trình duyệt của máy đang dùng. */
export function useCaseHistory(storageKey) {
  const [history, setHistory] = useState(() => loadHistory(storageKey));

  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(history));
  }, [storageKey, history]);

  return {
    history,
    add: (data) =>
      setHistory((prev) => [createEntry(data), ...prev].slice(0, HISTORY_LIMIT)),
    remove: (id) => setHistory((prev) => prev.filter((entry) => entry.id !== id)),
    clear: () => setHistory([]),
  };
}

export function formatTime(timestamp) {
  const d = new Date(timestamp);
  const pad = (x) => String(x).padStart(2, "0");
  return `${pad(d.getHours())}:${pad(d.getMinutes())} · ${pad(d.getDate())}/${pad(
    d.getMonth() + 1
  )}/${d.getFullYear()}`;
}
