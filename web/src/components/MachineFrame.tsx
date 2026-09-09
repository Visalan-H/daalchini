import { machineUrl, type Machine } from "../machines.ts";

/**
 * Daalchini's own page, embedded.
 *
 * They send no X-Frame-Options and no frame-ancestors policy, so this is
 * allowed. Framing beats rebuilding because buying involves payment, and that
 * should stay on their side of the line.
 *
 * No sandbox attribute on purpose. Their app needs scripts, storage and popups
 * to take a payment, and a sandbox tight enough to be worth having breaks it.
 */
export function MachineFrame({ machine, onClose }: { machine: Machine; onClose: () => void }) {
  const url = machineUrl(machine.machineId);

  return (
    <section className="frame" aria-label={`${machine.label} stock`}>
      <header className="frame-bar">
        <button type="button" className="icon-button" onClick={onClose} aria-label="Back to floors">
          <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
            <path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
          </svg>
        </button>
        <span className="badge">{machine.floor}</span>
        <span className="frame-title">{machine.label}</span>
        <a href={url} target="_blank" rel="noopener">
          Open direct
        </a>
      </header>

      <p className="frame-note">Daalchini asks you to log in first. Tap Skip in the corner to browse.</p>

      <iframe
        key={machine.machineId}
        src={url}
        title={`${machine.label} stock`}
        referrerPolicy="no-referrer"
        allow="payment"
      />
    </section>
  );
}
