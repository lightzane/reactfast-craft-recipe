export type Craftability = { hasIngredients: boolean; maxCraftable: number };

export type CraftBlockReason = 'missing-ingredients' | 'inventory-full' | null;

/**
 * Why crafting is blocked right now, or null if it isn't. Each cause is its
 * own named reason — not collapsed into a single boolean or an opaque
 * string — so callers can decide per-reason how (or whether) to surface it.
 */
export function getCraftBlockReason(info: Craftability | undefined): CraftBlockReason {
  if (!info || !info.hasIngredients) return 'missing-ingredients';
  if (info.maxCraftable === 0) return 'inventory-full';
  return null;
}
