import { BY_STOREY } from "../machines.ts";

interface Props {
  selected: number | null;
  lastUsed: number | null;
  onSelect: (machineId: number) => void;
}

/** Floors run top down, the way the building does. */
export function FloorList({ selected, lastUsed, onSelect }: Props) {
  return (
    <ul className="floors">
      {BY_STOREY.map((machine) => (
        <li key={machine.machineId}>
          <button
            type="button"
            className={`row${selected === machine.machineId ? " on" : ""}`}
            onClick={() => onSelect(machine.machineId)}
            aria-pressed={selected === machine.machineId}
          >
            <span className="badge">{machine.floor}</span>
            <span className="row-label">{machine.label}</span>
            {lastUsed === machine.machineId ? <span className="tag">last used</span> : null}
            <span className="row-meta">{machine.machineId}</span>
            <svg className="chev" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </li>
      ))}
    </ul>
  );
}
