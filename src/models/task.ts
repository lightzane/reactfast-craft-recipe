import { type Inventory } from '@/models/inventory';
import { type Recipe } from '@/models/recipe';

/**
 * Task = "turn in this many of this recipe's output, and whether that's done yet."
 * quantityRequired is the task's own order size — independent of how much a
 * single craft of the recipe produces, so turning one in can take several crafts.
 */
export class Task {
  id: string;
  recipeId: string;
  quantityRequired: number;
  completed: boolean;

  constructor(data: { recipeId: string; quantityRequired: number; completed?: boolean }) {
    this.id = crypto.randomUUID();
    this.recipeId = data.recipeId;
    this.quantityRequired = data.quantityRequired;
    this.completed = data.completed ?? false;
  }

  /** Checks if the inventory currently holds enough of the recipe's output to turn this in. */
  canTurnIn(inventory: Inventory, recipe: Recipe): boolean {
    return inventory.getQuantity(recipe.outputItemId) >= this.quantityRequired;
  }

  /**
   * Turns in this task: removes quantityRequired of the recipe's output from
   * the inventory and marks the task completed. Throws a descriptive error
   * if it's already completed or the inventory doesn't hold enough — mirrors
   * how a FastAPI endpoint would raise an HTTPException with a message.
   */
  turnIn(inventory: Inventory, recipe: Recipe): void {
    if (this.completed) {
      throw new Error('This task has already been turned in.');
    }
    if (!this.canTurnIn(inventory, recipe)) {
      throw new Error(`Not enough ${recipe.name} to turn in — need ${this.quantityRequired}.`);
    }

    inventory.removeQuantity(recipe.outputItemId, this.quantityRequired);
    this.completed = true;
  }
}
