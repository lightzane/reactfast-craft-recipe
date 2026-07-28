import { useEffect, useState } from 'react';

import { AddRecipeDialog } from '@/components/add-recipe-dialog';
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
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { type Item } from '@/models/item';
import { type Recipe } from '@/models/recipe';
import { ROUTE_NAMES } from '@/router/constants';
import { inventoryService } from '@/services/inventory-service';
import { itemService } from '@/services/item-service';
import { recipeService } from '@/services/recipe-service';

export default function Recipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  // Whether/how much each recipe can be crafted right now — comes from
  // recipeService.getCraftability(), which mirrors Recipe.getCraftability()
  // so this logic is never re-derived here.
  const [craftability, setCraftability] = useState<
    Record<string, { hasIngredients: boolean; maxCraftable: number }>
  >({});
  const [loading, setLoading] = useState(true);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [crafting, setCrafting] = useState(false);
  const [search, setSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshQuantities() {
    const entries = await inventoryService.getAll();
    setQuantities(Object.fromEntries(entries.map((entry) => [entry.itemId, entry.quantity])));
  }

  async function refreshCraftability(recipeList: Recipe[]) {
    const entries = await Promise.all(
      recipeList.map(async (r) => [r.id, await recipeService.getCraftability(r.id)] as const)
    );
    setCraftability(Object.fromEntries(entries));
  }

  async function loadData() {
    setLoading(true);
    try {
      const [allRecipes, allItems, entries] = await Promise.all([
        recipeService.getAll(),
        itemService.getAll(),
        inventoryService.getAll(),
      ]);

      setRecipes(allRecipes);
      setItems(allItems);
      setQuantities(Object.fromEntries(entries.map((entry) => [entry.itemId, entry.quantity])));
      await refreshCraftability(allRecipes);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load recipes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function getItem(itemId: string): Item | undefined {
    return items.find((item) => item.id === itemId);
  }

  /** Why a recipe can't be crafted right now, or null if it can. */
  function getCraftBlockReason(recipeId: string): string | null {
    const info = craftability[recipeId];
    if (!info || !info.hasIngredients) return 'Missing ingredients.';
    if (info.maxCraftable === 0) return 'Inventory is full — free up space first.';
    return null;
  }

  async function handleCraftOnce(recipe: Recipe) {
    setCrafting(true);
    try {
      await recipeService.craft(recipe.id);
      await refreshQuantities();
      await refreshCraftability(recipes);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to craft.');
    }
    setCrafting(false);
  }

  async function handleCraftMax(recipe: Recipe) {
    setCrafting(true);
    const times = craftability[recipe.id]?.maxCraftable ?? 0;
    try {
      for (let i = 0; i < times; i++) {
        await recipeService.craft(recipe.id);
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to craft.');
    }
    await refreshQuantities();
    await refreshCraftability(recipes);
    setCrafting(false);
  }

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (recipes.length === 0) {
    return (
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold">Recipes</h2>
        <EmptyState
          message="No recipes yet. Load sample data to get started."
          actionLabel="Go to Settings"
          actionTo={`/${ROUTE_NAMES.settings}`}
        />
        {items.length > 0 && (
          <div className="mt-3 flex justify-center">
            <AddRecipeDialog items={items} onCreated={loadData} />
          </div>
        )}
        <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
      </div>
    );
  }

  const filteredRecipes = recipes.filter((recipe) =>
    recipe.name.toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectedRecipe = recipes.find((recipe) => recipe.id === selectedRecipeId) ?? null;
  const selectedMaxCraftable = selectedRecipe
    ? (craftability[selectedRecipe.id]?.maxCraftable ?? 0)
    : 0;
  const selectedBlockReason = selectedRecipe ? getCraftBlockReason(selectedRecipe.id) : null;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold">Recipes</h2>
      <div className="mb-4 flex flex-col gap-2 sm:flex-row">
        <Input
          placeholder="Search recipes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="flex-1"
        />
        <AddRecipeDialog items={items} onCreated={loadData} />
      </div>
      {filteredRecipes.length === 0 ? (
        <p className="text-muted-foreground text-sm">No recipes match “{search}”.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
          {filteredRecipes.map((recipe) => {
            const blocked = getCraftBlockReason(recipe.id) !== null;
            const owned = quantities[recipe.outputItemId] ?? 0;
            return (
              <Tooltip key={recipe.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setSelectedRecipeId(recipe.id)}
                    aria-label={recipe.name}
                    className={`bg-card hover:border-primary relative flex aspect-square items-center justify-center rounded-lg border p-2 transition-colors ${
                      blocked ? 'opacity-40 grayscale' : ''
                    }`}
                  >
                    <img
                      src={recipe.imageUrl}
                      alt={recipe.name}
                      className="h-full w-full object-contain"
                    />
                    <Badge variant="default" className="absolute right-1 bottom-1">
                      {owned}
                    </Badge>
                  </button>
                </TooltipTrigger>
                <TooltipContent>{recipe.name}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>
      )}

      <Dialog
        open={selectedRecipe !== null}
        onOpenChange={(open) => !open && setSelectedRecipeId(null)}
      >
        <DialogContent>
          {selectedRecipe && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedRecipe.name}</DialogTitle>
                <DialogDescription>
                  Produces {selectedRecipe.outputQuantity} per craft
                </DialogDescription>
              </DialogHeader>
              <img
                src={selectedRecipe.imageUrl}
                alt={selectedRecipe.name}
                className="mx-auto h-32 w-32 object-contain"
              />
              <ul className="flex flex-col gap-1 text-sm">
                {selectedRecipe.ingredients.map((ingredient) => {
                  const item = getItem(ingredient.itemId);
                  const have = quantities[ingredient.itemId] ?? 0;
                  const enough = have >= ingredient.quantityRequired;
                  return (
                    <li
                      key={ingredient.itemId}
                      className={`flex items-center gap-2 rounded-md px-2 py-1.5 ${
                        enough ? 'bg-muted/50' : 'bg-destructive/10'
                      }`}
                    >
                      {item && (
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      )}
                      <span className="flex-1 truncate">{item?.name ?? 'Unknown item'}</span>
                      <span
                        className={`shrink-0 font-medium ${enough ? 'text-muted-foreground' : 'text-destructive'}`}
                      >
                        {have} / {ingredient.quantityRequired}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {selectedBlockReason && (
                <p className="text-destructive text-sm">{selectedBlockReason}</p>
              )}
              <DialogFooter className="items-center sm:justify-between">
                <span className="text-muted-foreground text-sm">
                  You have {quantities[selectedRecipe.outputItemId] ?? 0}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    disabled={selectedBlockReason !== null || crafting}
                    onClick={() => handleCraftMax(selectedRecipe)}
                  >
                    Craft Max (×{selectedMaxCraftable})
                  </Button>
                  <Button
                    disabled={selectedBlockReason !== null || crafting}
                    onClick={() => handleCraftOnce(selectedRecipe)}
                  >
                    Craft
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
    </div>
  );
}
