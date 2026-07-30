import { Button } from '@/components/ui/button';
import { DialogFooter } from '@/components/ui/dialog';
import { GainBadge } from '@/components/gain-badge';
import { SuccessLabel } from '@/components/success-label';
import { getCraftBlockReason, type Craftability } from '@/lib/craftability';
import { cn } from '@/lib/utils';
import { type Item } from '@/models/item';
import { type Recipe } from '@/models/recipe';

type CraftPanelProps = {
  recipe: Recipe;
  items: Item[];
  quantities: Record<string, number>;
  craftability: Craftability | undefined;
  crafting: boolean;
  onCraftOnce: () => void;
  onCraftMax: () => void;
  /** When provided, ingredient rows become clickable shortcuts to that item. */
  onSelectItem?: (itemId: string) => void;
  /** Briefly hides both Craft/Craft Max buttons behind a single success checkmark. */
  justCrafted?: boolean;
  /** Floats up next to "You have X" right after a successful craft. */
  gain?: { id: number; amount: number } | null;
};

/**
 * The ingredient checklist + Craft/Craft Max controls for a recipe. Shared
 * between the Recipes page's own dialog and the Home page (shown there for
 * a non-raw item's matching recipe), so the two can't drift out of sync.
 */
export function CraftPanel({
  recipe,
  items,
  quantities,
  craftability,
  crafting,
  onCraftOnce,
  onCraftMax,
  onSelectItem,
  justCrafted,
  gain,
}: CraftPanelProps) {
  function getItem(itemId: string): Item | undefined {
    return items.find((item) => item.id === itemId);
  }

  const blockReason = getCraftBlockReason(craftability);
  const blocked = blockReason !== null;
  // "missing-ingredients" isn't shown as text — the ingredient rows below
  // already turn red for exactly what's short; a message here would just
  // repeat that. "inventory-full" has nothing else conveying it, so it gets one.
  const blockMessage =
    blockReason === 'inventory-full' ? 'Inventory is full — free up space first.' : null;

  return (
    <>
      <ul className="flex flex-col gap-1 text-sm">
        {recipe.ingredients.map((ingredient) => {
          const item = getItem(ingredient.itemId);
          const have = quantities[ingredient.itemId] ?? 0;
          const enough = have >= ingredient.quantityRequired;
          const rowClassName = cn(
            'flex items-center gap-2 rounded-md px-2 py-1.5',
            enough ? 'bg-muted/50' : 'bg-destructive/10'
          );
          const rowContent = (
            <>
              {item && (
                <img src={item.imageUrl} alt="" className="h-6 w-6 shrink-0 object-contain" />
              )}
              <span className="flex-1 truncate">{item?.name ?? 'Unknown item'}</span>
              <span
                className={cn(
                  'shrink-0 font-medium',
                  enough ? 'text-muted-foreground' : 'text-destructive'
                )}
              >
                {have} / {ingredient.quantityRequired}
              </span>
            </>
          );

          if (!onSelectItem) {
            return (
              <li key={ingredient.itemId} className={rowClassName}>
                {rowContent}
              </li>
            );
          }

          return (
            <li key={ingredient.itemId}>
              <button
                type="button"
                onClick={() => onSelectItem(ingredient.itemId)}
                className={cn(rowClassName, 'hover:bg-accent w-full text-left transition-colors')}
              >
                {rowContent}
              </button>
            </li>
          );
        })}
      </ul>
      {blockMessage && <p className="text-destructive text-sm">{blockMessage}</p>}
      <DialogFooter className="items-center sm:justify-between">
        <span className="text-muted-foreground relative text-sm">
          You have {quantities[recipe.outputItemId] ?? 0}
          {gain && <GainBadge key={gain.id} amount={gain.amount} />}
        </span>
        <div className="flex gap-2">
          {justCrafted ? (
            <SuccessLabel />
          ) : (
            <>
              <Button variant="outline" disabled={blocked || crafting} onClick={onCraftMax}>
                Craft Max (×{craftability?.maxCraftable ?? 0})
              </Button>
              <Button disabled={blocked || crafting} onClick={onCraftOnce}>
                Craft
              </Button>
            </>
          )}
        </div>
      </DialogFooter>
    </>
  );
}
