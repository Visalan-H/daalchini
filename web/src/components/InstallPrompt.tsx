import { useInstall } from "../useInstall.ts";

/**
 * The footer line about installing. It changes with what the browser allows:
 * a real button where we can trigger the native prompt, the manual steps on
 * iOS, and nothing once the app is installed.
 */
export function InstallPrompt() {
  const { installed, platform, promptInstall } = useInstall();

  if (installed) return null;

  if (platform === "prompt") {
    return (
      <p className="foot">
        <button type="button" className="install" onClick={() => promptInstall()}>
          Add to home screen
        </button>{" "}
        for one tap.
      </p>
    );
  }

  if (platform === "ios") {
    return (
      <p className="foot">
        Add to your home screen for one tap: tap Share, then Add to Home Screen.
      </p>
    );
  }

  return <p className="foot">Add to your home screen for one tap.</p>;
}
