import { type Inventory } from '@/models/inventory';

/**
 * RecipeIngredient = one row: "this item, this many required."
 * Just data — no methods.
 */
export class RecipeIngredient {
  itemId: string;
  quantityRequired: number;

  constructor(data: { itemId: string; quantityRequired: number }) {
    this.itemId = data.itemId;
    this.quantityRequired = data.quantityRequired;
  }
}

/**
 * Recipe = a craftable definition: what ingredients it needs,
 * and what item (+ how much) it produces.
 *
 * craft() lives here (not on Inventory) — the recipe knows how
 * to craft itself, given an inventory to check/consume from.
 *
 * Since crafted outputs are just regular Items too, a Recipe's
 * output can itself be used as an ingredient in another Recipe —
 * this is what makes crafting chains possible.
 */
export class Recipe {
  id: string;
  name: string;
  imageUrl: string;
  ingredients: RecipeIngredient[];
  outputItemId: string;
  outputQuantity: number;

  constructor(data: {
    name: string;
    imageUrl: string;
    ingredients: RecipeIngredient[];
    outputItemId: string;
    outputQuantity: number;
  }) {
    this.id = crypto.randomUUID();
    this.name = data.name;
    this.imageUrl = data.imageUrl;
    this.ingredients = data.ingredients;
    this.outputItemId = data.outputItemId;
    this.outputQuantity = data.outputQuantity;
  }

  /** Checks if the given inventory has enough of every required ingredient. */
  canCraft(inventory: Inventory): boolean {
    return this.ingredients.every(
      (ingredient) => inventory.getQuantity(ingredient.itemId) >= ingredient.quantityRequired
    );
  }

  /**
   * Attempts to craft this recipe: consumes ingredients, adds the output.
   * Returns true if crafting succeeded, false if ingredients were missing
   * or the inventory didn't have room for the output.
   */
  craft(inventory: Inventory): boolean {
    if (!this.canCraft(inventory)) {
      return false;
    }

    // Remove all required ingredients first
    for (const ingredient of this.ingredients) {
      inventory.removeQuantity(ingredient.itemId, ingredient.quantityRequired);
    }

    // Add the crafted output
    return inventory.addQuantity(this.outputItemId, this.outputQuantity);
  }
}
