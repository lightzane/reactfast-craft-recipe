export type Craftability = { hasIngredients: boolean; maxCraftable: number };

/** Why a recipe can't be crafted right now, or null if it can — shared by grid dimming and the craft panel. */
export function getCraftBlockReason(info: Craftability | undefined): string | null {
  if (!info || !info.hasIngredients) return 'Missing ingredients.';
  if (info.maxCraftable === 0) return 'Inventory is full — free up space first.';
  return null;
}
