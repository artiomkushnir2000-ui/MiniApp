import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { authenticateWithTelegram } from "../api/client";
import type { TelegramUserPayload } from "../types";
import type { TelegramWebApp } from "../types/telegram";

interface TelegramContextValue {
  tg: TelegramWebApp | null;
  token: string | null;
  user: TelegramUserPayload | null;
  theme: "light" | "dark";
  loading: boolean;
  error: string | null;
  isTelegramEnv: boolean;
  refreshAuth: () => Promise<void>;
}

const TelegramContext = createContext<TelegramContextValue | null>(null);

export function TelegramProvider({ children }: { children: React.ReactNode }) {
  const [tg, setTg] = useState<TelegramWebApp | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<TelegramUserPayload | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isTelegramEnv, setIsTelegramEnv] = useState(true);

  useEffect(() => {
    const webApp = window.Telegram?.WebApp;
    if (!webApp) {
      setIsTelegramEnv(false);
      setLoading(false);
      return;
    }

    webApp.ready();
    webApp.expand();
    setTg(webApp);
    setTheme((webApp.colorScheme as "light" | "dark") ?? "light");
    setUser(webApp.initDataUnsafe?.user ?? null);

    const handleThemeChange = () =>
      setTheme((webApp.colorScheme as "light" | "dark") ?? "light");

    webApp.onEvent("themeChanged", handleThemeChange);
    return () => {
      webApp.offEvent("themeChanged", handleThemeChange);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const refreshAuth = useCallback(async () => {
    if (!tg) return;
    if (!tg.initData) {
      setError("initData is missing. Запустите мини-приложение из Telegram.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await authenticateWithTelegram(tg.initData);
      setToken(response.token);
      setUser(response.profile ?? tg.initDataUnsafe?.user ?? null);
      tg.HapticFeedback?.impactOccurred("soft");
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Auth error");
      tg?.showAlert("Не удалось подтвердить initData. Попробуйте позже.");
    } finally {
      setLoading(false);
    }
  }, [tg]);

  useEffect(() => {
    if (tg) {
      void refreshAuth();
    }
  }, [tg, refreshAuth]);

  const value = useMemo(
    () => ({ tg, token, user, theme, loading, error, isTelegramEnv, refreshAuth }),
    [tg, token, user, theme, loading, error, isTelegramEnv, refreshAuth],
  );

  return <TelegramContext.Provider value={value}>{children}</TelegramContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTelegram() {
  const ctx = useContext(TelegramContext);
  if (!ctx) {
    throw new Error("useTelegram must be used within TelegramProvider");
  }
  return ctx;
}
