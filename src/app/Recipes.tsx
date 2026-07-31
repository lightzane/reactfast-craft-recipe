import { useEffect, useState } from 'react';

import { AddRecipeDialog } from '@/components/add-recipe-dialog';
import { EmptyState } from '@/components/empty-state';
import { ErrorDialog } from '@/components/error-dialog';
import { SuccessDialog } from '@/components/success-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { type Item } from '@/models/item';
import { type Recipe } from '@/models/recipe';
import { ROUTE_NAMES } from '@/router/constants';
import { itemService } from '@/services/item-service';
import { recipeService } from '@/services/recipe-service';

export default function Recipes() {
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  async function loadData() {
    setLoading(true);
    try {
      const [allRecipes, allItems] = await Promise.all([
        recipeService.getAll(),
        itemService.getAll(),
      ]);

      setRecipes(allRecipes);
      setItems(allItems);
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load recipes.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleCreated({ name, isRawMaterial }: { name: string; isRawMaterial: boolean }) {
    loadData();
    setSuccessMessage(
      isRawMaterial
        ? `"${name}" was added as a raw material — you'll find it on the Home page.`
        : `"${name}" was added as a recipe.`
    );
  }

  /** A Recipe has no name/image of its own — both belong to the item it produces. */
  function getOutputItem(recipe: Recipe): Item | undefined {
    return items.find((item) => item.id === recipe.outputItemId);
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
            <AddRecipeDialog items={items} onCreated={handleCreated} />
          </div>
        )}
        <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
        <SuccessDialog message={successMessage} onClose={() => setSuccessMessage(null)} />
      </div>
    );
  }

  const filteredRecipes = recipes.filter((recipe) =>
    (getOutputItem(recipe)?.name ?? '').toLowerCase().includes(search.trim().toLowerCase())
  );

  const selectedRecipe = recipes.find((recipe) => recipe.id === selectedRecipeId) ?? null;
  const selectedOutputItem = selectedRecipe ? getOutputItem(selectedRecipe) : undefined;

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
        <AddRecipeDialog items={items} onCreated={handleCreated} />
      </div>
      {filteredRecipes.length === 0 ? (
        <p className="text-muted-foreground text-sm">No recipes match “{search}”.</p>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-2">
          {filteredRecipes.map((recipe) => {
            const outputItem = getOutputItem(recipe);
            const name = outputItem?.name ?? 'Unknown item';
            return (
              <Tooltip key={recipe.id}>
                <TooltipTrigger asChild>
                  <button
                    onClick={() => setSelectedRecipeId(recipe.id)}
                    aria-label={name}
                    className="bg-card hover:border-primary flex aspect-square items-center justify-center rounded-lg border p-2 transition-colors"
                  >
                    {outputItem && (
                      <img
                        src={outputItem.imageUrl}
                        alt={name}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </button>
                </TooltipTrigger>
                <TooltipContent>{name}</TooltipContent>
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
                <DialogTitle>{selectedOutputItem?.name ?? 'Unknown item'}</DialogTitle>
                <DialogDescription>
                  Produces {selectedRecipe.outputQuantity} per craft
                </DialogDescription>
              </DialogHeader>
              {selectedOutputItem && (
                <img
                  src={selectedOutputItem.imageUrl}
                  alt={selectedOutputItem.name}
                  className="mx-auto h-32 w-32 object-contain"
                />
              )}
              <ul className="flex flex-col gap-1 text-sm">
                {selectedRecipe.ingredients.map((ingredient) => {
                  const item = items.find((i) => i.id === ingredient.itemId);
                  return (
                    <li
                      key={ingredient.itemId}
                      className="bg-muted/50 flex items-center gap-2 rounded-md px-2 py-1.5"
                    >
                      {item && (
                        <img
                          src={item.imageUrl}
                          alt=""
                          className="h-6 w-6 shrink-0 object-contain"
                        />
                      )}
                      <span className="flex-1 truncate">{item?.name ?? 'Unknown item'}</span>
                      <span className="text-muted-foreground shrink-0 font-medium">
                        ×{ingredient.quantityRequired}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
      <SuccessDialog message={successMessage} onClose={() => setSuccessMessage(null)} />
    </div>
  );
}
