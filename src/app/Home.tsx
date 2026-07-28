import { useEffect, useState } from 'react';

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
import { type Item } from '@/models/item';
import { type Recipe } from '@/models/recipe';
import { inventoryService } from '@/services/inventory-service';
import { itemService } from '@/services/item-service';
import { recipeService } from '@/services/recipe-service';

type Section = { title: string; items: Item[] };

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    const [allItems, allRecipes] = await Promise.all([
      itemService.getAll(),
      recipeService.getAll(),
    ]);
    const quantityEntries = await Promise.all(
      allItems.map(async (item) => [item.id, await inventoryService.getQuantity(item.id)] as const)
    );

    setItems(allItems);
    setRecipes(allRecipes);
    setQuantities(Object.fromEntries(quantityEntries));
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleGrow(itemId: string, growAmount: number) {
    const grew = await inventoryService.grow(itemId, growAmount);
    if (!grew) return;

    const quantity = await inventoryService.getQuantity(itemId);
    setQuantities((prev) => ({ ...prev, [itemId]: quantity }));
  }

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  // An item is an "intermediate" if some recipe consumes it as an ingredient;
  // otherwise it's either a raw crop (growable) or a final dish.
  const ingredientItemIds = new Set(recipes.flatMap((r) => r.ingredients.map((i) => i.itemId)));

  const sections: Section[] = [
    { title: 'Raw Crops', items: items.filter((item) => item.growAmount !== undefined) },
    {
      title: 'Cooking Intermediates',
      items: items.filter(
        (item) => item.growAmount === undefined && ingredientItemIds.has(item.id)
      ),
    },
    {
      title: 'Final Dishes',
      items: items.filter(
        (item) => item.growAmount === undefined && !ingredientItemIds.has(item.id)
      ),
    },
  ].filter((section) => section.items.length > 0);

  const selectedItem = items.find((item) => item.id === selectedItemId) ?? null;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold">Inventory</h2>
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
                  <button
                    key={item.id}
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
    </div>
  );
}
