import { LucidePlus, LucideTrash2 } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { type Item } from '@/models/item';
import { RecipeIngredient } from '@/models/recipe';
import { itemService } from '@/services/item-service';
import { recipeService } from '@/services/recipe-service';

type IngredientRow = { itemId: string; quantity: number };

type AddRecipeDialogProps = {
  items: Item[];
  onCreated: (result: { name: string; isRawMaterial: boolean }) => void;
};

const EMPTY_ROW: IngredientRow = { itemId: '', quantity: 1 };

/**
 * Dialog + form for defining a brand new item — Name/Image URL define the
 * item itself. With no ingredients, it's created as a plain raw material
 * (grown via Grow Amount). With ingredients, a matching Recipe is also
 * created so it can be crafted instead — mirrors how seed.ts builds things:
 * the output Item always exists first, the Recipe (if any) points at it.
 */
export function AddRecipeDialog({ items, onCreated }: AddRecipeDialogProps) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [growAmount, setGrowAmount] = useState(1);
  const [outputQuantity, setOutputQuantity] = useState(1);
  const [ingredients, setIngredients] = useState<IngredientRow[]>([EMPTY_ROW]);
  const [formError, setFormError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const validIngredients = ingredients.filter((row) => row.itemId);
  const isRawMaterial = validIngredients.length === 0;

  function resetForm() {
    setName('');
    setImageUrl('');
    setGrowAmount(1);
    setOutputQuantity(1);
    setIngredients([EMPTY_ROW]);
    setFormError(null);
  }

  function handleOpenChange(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) resetForm();
  }

  function updateIngredient(index: number, changes: Partial<IngredientRow>) {
    setIngredients((prev) => prev.map((row, i) => (i === index ? { ...row, ...changes } : row)));
  }

  function addIngredientRow() {
    setIngredients((prev) => [...prev, { ...EMPTY_ROW }]);
  }

  function removeIngredientRow(index: number) {
    setIngredients((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit() {
    setFormError(null);

    if (!name.trim() || !imageUrl.trim()) {
      setFormError('Name and image URL are required.');
      return;
    }

    if (isRawMaterial) {
      if (growAmount < 1) {
        setFormError('Grow amount must be at least 1.');
        return;
      }
    } else {
      if (validIngredients.some((row) => row.quantity < 1)) {
        setFormError('Ingredient quantities must be at least 1.');
        return;
      }
      const ingredientItemIds = validIngredients.map((row) => row.itemId);
      if (new Set(ingredientItemIds).size !== ingredientItemIds.length) {
        setFormError('Each ingredient can only be used once per recipe.');
        return;
      }
      if (outputQuantity < 1) {
        setFormError('Output quantity must be at least 1.');
        return;
      }
    }

    setCreating(true);
    try {
      const newItem = await itemService.create({
        name: name.trim(),
        imageUrl: imageUrl.trim(),
        growAmount: isRawMaterial ? growAmount : undefined,
      });

      if (!isRawMaterial) {
        await recipeService.create({
          outputItemId: newItem.id,
          outputQuantity,
          ingredients: validIngredients.map(
            (row) => new RecipeIngredient({ itemId: row.itemId, quantityRequired: row.quantity })
          ),
        });
      }

      handleOpenChange(false);
      onCreated({ name: name.trim(), isRawMaterial });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to create.');
    } finally {
      setCreating(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <LucidePlus />
          Add Recipe
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Recipe</DialogTitle>
          <DialogDescription>
            Name and image define the new item. Add ingredients to make it craftable, or leave them
            empty to create a raw material instead.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="recipe-name" className="text-sm font-medium">
              Name
            </label>
            <Input
              id="recipe-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Iron Pickaxe"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="recipe-image" className="text-sm font-medium">
              Image URL
            </label>
            <Input
              id="recipe-image"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Ingredients</span>
            {ingredients.map((row, index) => (
              <div key={index} className="flex items-center gap-2">
                <Select
                  value={row.itemId}
                  onValueChange={(value) => updateIngredient(index, { itemId: value })}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Choose an item" />
                  </SelectTrigger>
                  <SelectContent>
                    {items.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Input
                  type="number"
                  min={1}
                  className="w-16"
                  value={row.quantity}
                  onChange={(e) => updateIngredient(index, { quantity: Number(e.target.value) })}
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  disabled={ingredients.length === 1}
                  onClick={() => removeIngredientRow(index)}
                  aria-label="Remove ingredient"
                >
                  <LucideTrash2 />
                </Button>
              </div>
            ))}
            <Button variant="outline" size="sm" className="w-fit" onClick={addIngredientRow}>
              <LucidePlus />
              Add Ingredient
            </Button>
          </div>

          {isRawMaterial ? (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="recipe-grow" className="text-sm font-medium">
                Grow Amount
              </label>
              <p className="text-muted-foreground text-sm">
                No ingredients added — this will be created as a raw material, grown via a button
                instead of crafted.
              </p>
              <Input
                id="recipe-grow"
                type="number"
                min={1}
                className="w-24"
                value={growAmount}
                onChange={(e) => setGrowAmount(Number(e.target.value))}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <label htmlFor="recipe-output-qty" className="text-sm font-medium">
                Output Quantity
              </label>
              <Input
                id="recipe-output-qty"
                type="number"
                min={1}
                className="w-24"
                value={outputQuantity}
                onChange={(e) => setOutputQuantity(Number(e.target.value))}
              />
            </div>
          )}

          {formError && <p className="text-destructive text-sm">{formError}</p>}
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={creating}>
            {creating ? 'Creating...' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
