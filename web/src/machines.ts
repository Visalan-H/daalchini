export interface Machine {
  machineId: number;
  floor: string;
  label: string;
  /** Which storey it sits on. Used to order the list top down. */
  storey: number;
}

/**
 * Daalchini names these machines "Vm 1" through "Vm 4", which tells you nothing
 * about where they are. The floors below came from walking the building.
 *
 * To add one, scan its QR and copy machineId out of the URL.
 */
export const MACHINES: Machine[] = [
  { machineId: 6940, floor: "4F", label: "Fourth floor", storey: 4 },
  { machineId: 6943, floor: "2F", label: "Second floor", storey: 2 },
  { machineId: 6942, floor: "1F", label: "First floor", storey: 1 },
  { machineId: 6941, floor: "GF", label: "Ground floor", storey: 0 },
];

/** Highest floor first, the way the building is stacked. */
export const BY_STOREY: Machine[] = [...MACHINES].sort((a, b) => b.storey - a.storey);

export function machineUrl(machineId: number): string {
  return `https://webapp.daalchini.co.in/items?machineId=${machineId}&value=null&showItems=true`;
}
