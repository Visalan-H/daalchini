import { useEffect, useState } from "react";

// Chrome fires this before it would show its own install UI. We catch it, stash
// it, and fire it later from our own button. It isn't in the DOM lib types yet.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

type Platform = "prompt" | "ios" | "other";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    // iOS Safari doesn't support display-mode, it has its own flag.
    (window.navigator as { standalone?: boolean }).standalone === true
  );
}

function isIOS(): boolean {
  const ua = navigator.userAgent;
  // iPadOS 13+ reports as a Mac, so a touch Mac counts too.
  return /iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

/**
 * Tells the UI how the user can install, if at all.
 *
 * `prompt`: Chrome/Edge/Android gave us a deferred event, so a button can fire
 * the native prompt. `ios`: Safari never prompts, so we show the manual steps.
 * `other`: nothing to offer beyond what the browser does on its own. `installed`:
 * already added, so show nothing.
 */
export function useInstall() {
  const [installed, setInstalled] = useState(isStandalone);
  const [deferred, setDeferred] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const platform: Platform = deferred ? "prompt" : isIOS() ? "ios" : "other";

  const promptInstall = async () => {
    if (!deferred) return;
    await deferred.prompt();
    await deferred.userChoice;
    // A prompt is single use. Drop it whether they accepted or not.
    setDeferred(null);
  };

  return { installed, platform, promptInstall };
}
