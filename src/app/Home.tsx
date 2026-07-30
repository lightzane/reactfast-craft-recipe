import { LucideArrowLeft } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { CraftPanel } from '@/components/craft-panel';
import { EmptyState } from '@/components/empty-state';
import { ErrorDialog } from '@/components/error-dialog';
import { GainBadge } from '@/components/gain-badge';
import { SuccessLabel } from '@/components/success-label';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { type Craftability } from '@/lib/craftability';
import { cn } from '@/lib/utils';
import { type Item } from '@/models/item';
import { type Recipe } from '@/models/recipe';
import { ROUTE_NAMES } from '@/router/constants';
import { inventoryService } from '@/services/inventory-service';
import { itemService } from '@/services/item-service';
import { recipeService } from '@/services/recipe-service';

type Section = { title: string; items: Item[] };

// How long the success label + floating "+N" stay up after a Grow/Craft
// action succeeds. Matches GainBadge's own delay-500 + duration-1000.
const SUCCESS_FEEDBACK_MS = 1500;

type SuccessKind = 'grow' | 'craftOnce' | 'craftMax';

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [maxCapacity, setMaxCapacity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  // Stack of item ids drilled through via ingredient clicks, so the dialog
  // can offer a "Back" step to the item that led here.
  const [itemTrail, setItemTrail] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [craftability, setCraftability] = useState<Craftability | undefined>(undefined);
  const [crafting, setCrafting] = useState(false);
  const [justSucceeded, setJustSucceeded] = useState<SuccessKind | null>(null);
  // `id` forces GainBadge to remount (and replay its animation) even if the
  // same amount fires twice in a row before the first one finishes fading.
  const [gain, setGain] = useState<{ id: number; amount: number } | null>(null);
  const successTimeouts = useRef<number[]>([]);

  const selectedItem = items.find((item) => item.id === selectedItemId) ?? null;
  // A non-raw item is craftable if some recipe produces it — Home shows the
  // same CraftPanel Recipes.tsx uses, so crafting works without leaving here.
  const selectedRecipe = selectedItem
    ? recipes.find((recipe) => recipe.outputItemId === selectedItem.id)
    : undefined;

  async function refreshQuantities() {
    const entries = await inventoryService.getAll();
    setQuantities(Object.fromEntries(entries.map((entry) => [entry.itemId, entry.quantity])));
  }

  async function loadData() {
    setLoading(true);
    try {
      const [allItems, allRecipes, capacity] = await Promise.all([
        itemService.getAll(),
        recipeService.getAll(),
        inventoryService.getMaxCapacity(),
      ]);

      setItems(allItems);
      setRecipes(allRecipes);
      setMaxCapacity(capacity);
      await refreshQuantities();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (!selectedRecipe) {
      setCraftability(undefined);
      return;
    }
    recipeService.getCraftability(selectedRecipe.id).then(setCraftability);
  }, [selectedRecipe]);

  useEffect(() => {
    return () => successTimeouts.current.forEach((id) => window.clearTimeout(id));
  }, []);

  function clearSuccessFeedback() {
    successTimeouts.current.forEach((id) => window.clearTimeout(id));
    successTimeouts.current = [];
    setJustSucceeded(null);
    setGain(null);
  }

  function triggerSuccess(kind: SuccessKind, amount: number) {
    successTimeouts.current.forEach((id) => window.clearTimeout(id));
    successTimeouts.current = [];

    setJustSucceeded(kind);
    setGain({ id: Date.now(), amount });

    successTimeouts.current.push(
      window.setTimeout(() => {
        setJustSucceeded(null);
        setGain(null);
      }, SUCCESS_FEEDBACK_MS)
    );
  }

  function handleSelectItem(itemId: string) {
    clearSuccessFeedback();
    if (selectedItemId) {
      setItemTrail((prev) => [...prev, selectedItemId]);
    }
    setSelectedItemId(itemId);
  }

  function handleBack() {
    const previous = itemTrail[itemTrail.length - 1];
    if (previous === undefined) return;
    clearSuccessFeedback();
    setItemTrail((prev) => prev.slice(0, -1));
    setSelectedItemId(previous);
  }

  async function handleGrow(itemId: string, growAmount: number) {
    try {
      await inventoryService.grow(itemId, growAmount);
      await refreshQuantities();
      triggerSuccess('grow', growAmount);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to grow item.');
    }
  }

  async function handleCraftOnce() {
    if (!selectedRecipe) return;
    setCrafting(true);
    try {
      await recipeService.craft(selectedRecipe.id);
      await refreshQuantities();
      setCraftability(await recipeService.getCraftability(selectedRecipe.id));
      triggerSuccess('craftOnce', selectedRecipe.outputQuantity);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to craft.');
    }
    setCrafting(false);
  }

  async function handleCraftMax() {
    if (!selectedRecipe) return;
    setCrafting(true);
    const times = craftability?.maxCraftable ?? 0;
    let crafted = 0;
    try {
      for (let i = 0; i < times; i++) {
        await recipeService.craft(selectedRecipe.id);
        crafted++;
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to craft.');
    }
    if (crafted > 0) {
      triggerSuccess('craftMax', crafted * selectedRecipe.outputQuantity);
    }
    await refreshQuantities();
    setCraftability(await recipeService.getCraftability(selectedRecipe.id));
    setCrafting(false);
  }

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold">Inventory</h2>
        <EmptyState
          message="Your inventory is empty. Load sample data to get started."
          actionLabel="Go to Settings"
          actionTo={`/${ROUTE_NAMES.settings}`}
        />
        <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
      </div>
    );
  }

  // An item is a "component" if some recipe consumes it as an ingredient;
  // otherwise it's either a raw material (growable) or a finished good.
  const ingredientItemIds = new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.itemId)));

  // Whether a recipe exists for this item AND every ingredient it needs is
  // already in stock — computed from data already loaded above, no extra
  // fetch. Used to tell "you're missing ingredients" (grayscale) apart from
  // "you have what you need, just go craft it" (dim only) for an empty tile.
  function canCraftItem(itemId: string): boolean {
    const recipe = recipes.find((r) => r.outputItemId === itemId);
    if (!recipe) return false;
    return recipe.ingredients.every(
      (ingredient) => (quantities[ingredient.itemId] ?? 0) >= ingredient.quantityRequired
    );
  }

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const sections: Section[] = [
    {
      title: 'Raw Materials',
      items: filteredItems.filter((item) => item.growAmount != null),
    },
    {
      title: 'Components',
      items: filteredItems.filter(
        (item) => item.growAmount == null && ingredientItemIds.has(item.id)
      ),
    },
    {
      title: 'Finished Goods',
      items: filteredItems.filter(
        (item) => item.growAmount == null && !ingredientItemIds.has(item.id)
      ),
    },
  ].filter((section) => section.items.length > 0);

  const totalQuantity = Object.values(quantities).reduce((sum, q) => sum + q, 0);
  const capacityPercent = maxCapacity > 0 ? (totalQuantity / maxCapacity) * 100 : 0;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold">Inventory</h2>
      <div className="mb-4 flex items-center gap-3">
        <Progress value={capacityPercent} className="flex-1" />
        <span className="text-muted-foreground shrink-0 text-sm">
          {totalQuantity} / {maxCapacity}
        </span>
      </div>
      <Input
        placeholder="Search items..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="mb-4 w-full"
      />
      {sections.length === 0 && (
        <p className="text-muted-foreground text-sm">No items match “{search}”.</p>
      )}
      <div className="flex flex-col gap-6">
        {sections.map((section) => (
          <div key={section.title}>
            <h3 className="text-muted-foreground mb-2 text-xs font-medium tracking-wide uppercase">
              {section.title}
            </h3>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
              {section.items.map((item) => {
                const quantity = quantities[item.id] ?? 0;
                return (
                  <Tooltip key={item.id}>
                    <TooltipTrigger asChild>
                      <button
                        onClick={() => {
                          clearSuccessFeedback();
                          setItemTrail([]);
                          setSelectedItemId(item.id);
                        }}
                        aria-label={item.name}
                        className={cn(
                          'bg-card hover:border-primary relative flex aspect-square items-center justify-center rounded-lg border p-2 transition-colors',
                          quantity === 0 &&
                            (canCraftItem(item.id) ? 'opacity-40' : 'opacity-40 grayscale')
                        )}
                      >
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="h-full w-full object-contain"
                        />
                        <Badge variant="default" className="absolute right-1 bottom-1">
                          {quantity}
                        </Badge>
                      </button>
                    </TooltipTrigger>
                    <TooltipContent>{item.name}</TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <Dialog
        open={selectedItem !== null}
        onOpenChange={(open) => {
          if (!open) {
            clearSuccessFeedback();
            setSelectedItemId(null);
            setItemTrail([]);
          }
        }}
      >
        <DialogContent>
          {selectedItem && (
            <>
              <DialogHeader>
                <div className="flex items-center gap-1">
                  {itemTrail.length > 0 && (
                    <Button variant="ghost" size="icon-sm" aria-label="Back" onClick={handleBack}>
                      <LucideArrowLeft strokeWidth="3.5" />
                    </Button>
                  )}
                  <DialogTitle>{selectedItem.name}</DialogTitle>
                </div>
                <DialogDescription>
                  {selectedRecipe ? (
                    `Produces ${selectedRecipe.outputQuantity} per craft`
                  ) : (
                    <span className="relative">
                      You have {quantities[selectedItem.id] ?? 0}.
                      {justSucceeded === 'grow' && gain && (
                        <GainBadge key={gain.id} amount={gain.amount} />
                      )}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                className="mx-auto h-32 w-32 object-contain"
              />
              {selectedItem.growAmount != null && (
                <DialogFooter>
                  {justSucceeded === 'grow' ? (
                    <SuccessLabel />
                  ) : (
                    <Button onClick={() => handleGrow(selectedItem.id, selectedItem.growAmount!)}>
                      Grow (+{selectedItem.growAmount})
                    </Button>
                  )}
                </DialogFooter>
              )}
              {selectedItem.growAmount == null && selectedRecipe && (
                <CraftPanel
                  recipe={selectedRecipe}
                  items={items}
                  quantities={quantities}
                  craftability={craftability}
                  crafting={crafting}
                  onCraftOnce={handleCraftOnce}
                  onCraftMax={handleCraftMax}
                  onSelectItem={handleSelectItem}
                  justCrafted={justSucceeded === 'craftOnce' || justSucceeded === 'craftMax'}
                  gain={justSucceeded === 'craftOnce' || justSucceeded === 'craftMax' ? gain : null}
                />
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
    </div>
  );
}
