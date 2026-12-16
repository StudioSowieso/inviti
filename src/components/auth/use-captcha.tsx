"use client";

import { useCallback, useRef } from "react";

/**
 * Cloudflare Turnstile tegen botaccounts. Supabase controleert het token (Authentication > Attack Protection);
 * de secret key staat alleen daar. De site key is openbaar.
 */
const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY || "0x4AAAAAAGzEXcIl_WQvVWhS";
const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Ruim, want soms moet de bezoeker zelf nog een vinkje zetten. */
const TIMEOUT_MS = 30_000;

type TurnstileApi = {
  render: (el: HTMLElement, options: Record<string, unknown>) => string;
  reset: (id: string) => void;
  remove: (id: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<void> | null = null;

function loadScript(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  loading ??= new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      loading = null;
      script.remove();
      reject(new Error("Turnstile niet geladen"));
    };
    document.head.appendChild(script);
  });
  return loading;
}

export const CAPTCHA_ERROR = "De beveiligingscontrole is niet gelukt. Ververs de pagina en probeer het opnieuw.";

/**
 * Geeft het element voor de controle en `getToken`. Een token is maar één keer te gebruiken,
 * dus na elke keer ophalen start er een nieuwe controle.
 */
export function useCaptcha() {
  const widget = useRef<string | null>(null);
  const token = useRef<string | null>(null);
  const waiting = useRef<((t: string | undefined) => void) | null>(null);

  const ref = useCallback((el: HTMLDivElement | null) => {
    if (!el) return;
    let cancelled = false;
    loadScript()
      .then(() => {
        if (cancelled || !window.turnstile) return;
        widget.current = window.turnstile.render(el, {
          sitekey: SITE_KEY,
          language: "nl",
          theme: "light",
          size: "flexible",
          appearance: "interaction-only",
          callback: (t: string) => {
            if (waiting.current) {
              waiting.current(t);
              waiting.current = null;
              if (widget.current) window.turnstile?.reset(widget.current);
            } else token.current = t;
          },
          "expired-callback": () => {
            token.current = null;
          },
          "error-callback": () => {
            token.current = null;
          },
        });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
      token.current = null;
    };
  }, []);

  const getToken = useCallback((): Promise<string | undefined> => {
    const ready = token.current;
    if (ready) {
      token.current = null;
      if (widget.current) window.turnstile?.reset(widget.current);
      return Promise.resolve(ready);
    }
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        waiting.current = null;
        resolve(undefined);
      }, TIMEOUT_MS);
      waiting.current = (t) => {
        clearTimeout(timer);
        resolve(t);
      };
    });
  }, []);

  return { captcha: <div ref={ref} className="empty:hidden" />, getToken };
}
