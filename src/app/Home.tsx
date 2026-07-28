import { useEffect, useState } from 'react';

import { EmptyState } from '@/components/empty-state';
import { ErrorDialog } from '@/components/error-dialog';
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
import { type Item } from '@/models/item';
import { type Recipe } from '@/models/recipe';
import { ROUTE_NAMES } from '@/router/constants';
import { inventoryService } from '@/services/inventory-service';
import { itemService } from '@/services/item-service';
import { recipeService } from '@/services/recipe-service';

type Section = { title: string; items: Item[] };

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [maxCapacity, setMaxCapacity] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [allItems, allRecipes, capacity] = await Promise.all([
        itemService.getAll(),
        recipeService.getAll(),
        inventoryService.getMaxCapacity(),
      ]);
      const quantityEntries = await Promise.all(
        allItems.map(
          async (item) => [item.id, await inventoryService.getQuantity(item.id)] as const
        )
      );

      setItems(allItems);
      setRecipes(allRecipes);
      setQuantities(Object.fromEntries(quantityEntries));
      setMaxCapacity(capacity);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load inventory.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleGrow(itemId: string, growAmount: number) {
    try {
      await inventoryService.grow(itemId, growAmount);
      const quantity = await inventoryService.getQuantity(itemId);
      setQuantities((prev) => ({ ...prev, [itemId]: quantity }));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to grow item.');
    }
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

  const filteredItems = items.filter((item) =>
    item.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const sections: Section[] = [
    {
      title: 'Raw Materials',
      items: filteredItems.filter((item) => item.growAmount !== undefined),
    },
    {
      title: 'Components',
      items: filteredItems.filter(
        (item) => item.growAmount === undefined && ingredientItemIds.has(item.id)
      ),
    },
    {
      title: 'Finished Goods',
      items: filteredItems.filter(
        (item) => item.growAmount === undefined && !ingredientItemIds.has(item.id)
      ),
    },
  ].filter((section) => section.items.length > 0);

  const selectedItem = items.find((item) => item.id === selectedItemId) ?? null;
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
                        onClick={() => setSelectedItemId(item.id)}
                        aria-label={item.name}
                        className={`bg-card hover:border-primary relative flex aspect-square items-center justify-center rounded-lg border p-2 transition-colors ${
                          quantity === 0 ? 'opacity-40 grayscale' : ''
                        }`}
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
        onOpenChange={(open) => !open && setSelectedItemId(null)}
      >
        <DialogContent>
          {selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedItem.name}</DialogTitle>
                <DialogDescription>You have {quantities[selectedItem.id] ?? 0}.</DialogDescription>
              </DialogHeader>
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
                className="mx-auto h-32 w-32 object-contain"
              />
              {selectedItem.growAmount !== undefined && (
                <DialogFooter>
                  <Button onClick={() => handleGrow(selectedItem.id, selectedItem.growAmount!)}>
                    Grow (+{selectedItem.growAmount})
                  </Button>
                </DialogFooter>
              )}
            </>
          )}
        </DialogContent>
      </Dialog>

      <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
    </div>
  );
}
