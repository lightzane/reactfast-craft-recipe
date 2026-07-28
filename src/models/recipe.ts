import { Inventory, InventoryEntry } from '@/models/inventory';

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
   * Checks if there's room for this recipe's output, accounting for the
   * capacity its own ingredients would free up when consumed. Compares
   * against the NET total (after removal, before adding) — not the current
   * total — otherwise a craft that nets out fine could be rejected.
   */
  hasRoomToCraft(inventory: Inventory): boolean {
    const ingredientTotal = this.ingredients.reduce((sum, i) => sum + i.quantityRequired, 0);
    const netTotal = inventory.getTotalQuantity() - ingredientTotal + this.outputQuantity;
    return netTotal <= inventory.maxCapacity;
  }

  /** Mutates the inventory for one craft. Only call once canCraft/hasRoomToCraft are known true. */
  private applyCraft(inventory: Inventory): void {
    for (const ingredient of this.ingredients) {
      inventory.removeQuantity(ingredient.itemId, ingredient.quantityRequired);
    }
    inventory.addQuantity(this.outputItemId, this.outputQuantity);
  }

  /**
   * Attempts to craft this recipe: consumes ingredients, adds the output.
   * Throws a descriptive error if ingredients are missing or there's no
   * room — mirrors how a FastAPI endpoint would raise an HTTPException with
   * a message, so the same failure reads the same way locally or remotely.
   */
  craft(inventory: Inventory): void {
    if (!this.canCraft(inventory)) {
      throw new Error(`Not enough ingredients to craft ${this.name}.`);
    }
    if (!this.hasRoomToCraft(inventory)) {
      throw new Error(`Inventory is full — no room to craft ${this.name}.`);
    }
    this.applyCraft(inventory);
  }

  /**
   * How many times this recipe could be crafted in a row right now, respecting
   * both ingredients and capacity. Simulates against a disposable clone of
   * the inventory using the same canCraft/hasRoomToCraft checks craft() uses,
   * so it can never drift from craft()'s own rules.
   */
  maxCraftable(inventory: Inventory): number {
    const scratch = new Inventory(
      inventory.entries.map((entry) => new InventoryEntry({ ...entry })),
      inventory.maxCapacity
    );

    let count = 0;
    while (this.canCraft(scratch) && this.hasRoomToCraft(scratch)) {
      this.applyCraft(scratch);
      count++;
    }
    return count;
  }

  /**
   * Everything the UI needs to decide whether/how much this recipe can be
   * crafted, bundled into one call. canCraft() and maxCraftable() are cheap
   * to call separately in-process, but the service layer that wraps this
   * stands in for a network boundary once connected to a backend — so this
   * is the one round-trip the UI actually needs, instead of two.
   */
  getCraftability(inventory: Inventory): { hasIngredients: boolean; maxCraftable: number } {
    return {
      hasIngredients: this.canCraft(inventory),
      maxCraftable: this.maxCraftable(inventory),
    };
  }
}
