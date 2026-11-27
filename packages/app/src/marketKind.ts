/**
 * The player-facing label of a market's kind (D-119). S1 §41 (P1): a large dependency has its
 * own market and prices under its sovereign's customs administration.
 */
export function marketKindLabel(kind: string): string {
  switch (kind) {
    case "imperial":
      return "Imperial customs area";
    case "shared":
      return "Shared multi-country market";
    case "dependency":
      return "Dependency market with its own prices";
    default:
      return "National market";
  }
}
