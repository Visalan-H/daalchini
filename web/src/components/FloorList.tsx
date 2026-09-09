import { BY_STOREY, type Machine } from "../machines.ts";

interface Props {
  selected: number | null;
  lastUsed: number | null;
  onSelect: (machineId: number) => void;
}

/**
 * Floors run top down, the way the building does. A storey with no machine gets
 * its own row instead of being left out, because "is there one on 3?" is the
 * other question people ask.
 */
export function FloorList({ selected, lastUsed, onSelect }: Props) {
  return (
    <ul className="floors">
      {BY_STOREY.map((machine, index) => (
        <li key={machine.machineId}>
          {missingBelow(BY_STOREY[index - 1], machine).map((storey) => (
            <div className="row empty" key={storey}>
              <span className="badge hollow">{storey}F</span>
              <span className="row-label">No machine</span>
            </div>
          ))}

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

/** Storeys between the machine above and this one that hold no machine. */
function missingBelow(above: Machine | undefined, current: Machine): number[] {
  if (!above) return [];
  const gaps: number[] = [];
  for (let storey = above.storey - 1; storey > current.storey; storey--) gaps.push(storey);
  return gaps;
}
