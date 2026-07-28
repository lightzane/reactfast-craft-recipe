import { type Inventory } from '@/models/inventory';

/**
 * Task = "turn in this many of this item, and whether that's done yet."
 * References an Item directly (not a Recipe) — the item could be a raw
 * material (grown) or a crafted good (crafted via some Recipe); a Task
 * doesn't care which, it only cares whether the inventory holds enough.
 * quantityRequired is the task's own order size — independent of how much
 * a single grow/craft produces, so turning one in can take several of either.
 */
export class Task {
  id: string;
  itemId: string;
  quantityRequired: number;
  completed: boolean;

  constructor(data: { itemId: string; quantityRequired: number; completed?: boolean }) {
    this.id = crypto.randomUUID();
    this.itemId = data.itemId;
    this.quantityRequired = data.quantityRequired;
    this.completed = data.completed ?? false;
  }

  /** Checks if the inventory currently holds enough of the item to turn this in. */
  canTurnIn(inventory: Inventory): boolean {
    return inventory.getQuantity(this.itemId) >= this.quantityRequired;
  }

  /**
   * Turns in this task: removes quantityRequired of the item from the
   * inventory and marks the task completed. Throws a descriptive error if
   * it's already completed or the inventory doesn't hold enough — mirrors
   * how a FastAPI endpoint would raise an HTTPException with a message.
   */
  turnIn(inventory: Inventory): void {
    if (this.completed) {
      throw new Error('This task has already been turned in.');
    }
    if (!this.canTurnIn(inventory)) {
      throw new Error(`Not enough of this item to turn in — need ${this.quantityRequired}.`);
    }

    inventory.removeQuantity(this.itemId, this.quantityRequired);
    this.completed = true;
  }
}
