export type Theme = "light" | "dark";

const STORAGE_KEY = "theme";
const CHANGE_EVENT = "themechange";
const DARK_QUERY = "(prefers-color-scheme: dark)";

export function getTheme(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
}

export function setTheme(theme: Theme) {
  applyTheme(theme);
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // 隐私模式下存储不可用，忽略即可。
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

function readStoredTheme(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

/**
 * 订阅主题变化：本页切换、其他标签页切换、以及系统配色变化（仅在用户未手动选择时跟随）。
 */
export function subscribeTheme(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_QUERY);

  function handleStorage(event: StorageEvent) {
    if (event.key !== STORAGE_KEY) return;
    if (event.newValue === "dark" || event.newValue === "light") applyTheme(event.newValue);
    onChange();
  }

  function handleSystem(event: MediaQueryListEvent) {
    if (readStoredTheme()) return;
    applyTheme(event.matches ? "dark" : "light");
    onChange();
  }

  window.addEventListener(CHANGE_EVENT, onChange);
  window.addEventListener("storage", handleStorage);
  media.addEventListener("change", handleSystem);

  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange);
    window.removeEventListener("storage", handleStorage);
    media.removeEventListener("change", handleSystem);
  };
}
