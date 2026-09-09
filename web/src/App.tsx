import { useEffect, useState } from "react";
import { FloorList } from "./components/FloorList.tsx";
import { MachineFrame } from "./components/MachineFrame.tsx";
import { ThemeToggle } from "./components/ThemeToggle.tsx";
import { MACHINES } from "./machines.ts";

const LAST_KEY = "daalchini:lastFloor";

export function App() {
  const [selected, setSelected] = useState<number | null>(null);
  const [lastUsed, setLastUsed] = useState<number | null>(null);

  // Marking the floor you used last is useful. Opening it for you is not,
  // it hides the list behind a page you may not have wanted.
  useEffect(() => {
    try {
      const last = Number(localStorage.getItem(LAST_KEY));
      if (MACHINES.some((m) => m.machineId === last)) setLastUsed(last);
    } catch {
      // Storage blocked. Nothing to remember, the list still works.
    }
  }, []);

  const select = (machineId: number) => {
    setSelected(machineId);
    setLastUsed(machineId);
    try {
      localStorage.setItem(LAST_KEY, String(machineId));
    } catch {
      // Same as above.
    }
  };

  const open = MACHINES.find((m) => m.machineId === selected) ?? null;

  return (
    <div className={`app${open ? " split" : ""}`}>
      <div className="panel">
        <header className="top">
          <span className="wordmark">Daalchini</span>
          <ThemeToggle />
        </header>

        <div className="intro">
          <h1>Which floor has food?</h1>
          <p>Four vending machines, four floors, one page. Pick a floor to see what is in it.</p>
        </div>

        <FloorList selected={selected} lastUsed={lastUsed} onSelect={select} />

        <p className="foot">Add this to your home screen and skip the sticker.</p>
      </div>

      {open ? <MachineFrame machine={open} onClose={() => setSelected(null)} /> : null}
    </div>
  );
}
