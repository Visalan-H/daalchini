import { useCallback, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";

const KEY = "theme";
type Theme = "light" | "dark";

function readStored(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

function systemTheme(): Theme {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function useTheme() {
  const [stored, setStored] = useState<Theme | null>(readStored);
  const [system, setSystem] = useState<Theme>(systemTheme);
  const [switching, setSwitching] = useState(false);

  useLayoutEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => setSystem(mq.matches ? "dark" : "light");
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const theme = stored ?? system;

  useLayoutEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggle = useCallback(() => {
    if (switching) return;

    const next: Theme = theme === "dark" ? "light" : "dark";
    const apply = () => {
      setStored(next);
      try {
        localStorage.setItem(KEY, next);
      } catch {
        // localStorage unavailable, private browsing for example. Session-only state still works.
      }
    };

    // A plain cross-fade: the old and new snapshots fade out and in, driven by
    // CSS on the ::view-transition pseudo-elements. Nothing to animate here.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduceMotion) {
      apply();
      return;
    }

    setSwitching(true);
    const transition = document.startViewTransition(() => flushSync(apply));
    transition.finished.finally(() => {
      setSwitching(false);
    });
  }, [theme, switching]);

  return { theme, toggle, switching };
}
