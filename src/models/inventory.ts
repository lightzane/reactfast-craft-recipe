/**
 * InventoryEntry = one row: "this item, this quantity."
 * It's just data — no methods.
 */
export class InventoryEntry {
  itemId: string;
  quantity: number;

  constructor(data: { itemId: string; quantity: number }) {
    this.itemId = data.itemId;
    this.quantity = data.quantity;
  }
}

/**
 * Inventory = the whole collection of InventoryEntry rows,
 * plus the methods to manage them.
 *
 * It only ever manages QUANTITIES. It does not know an item's
 * name, image, or growAmount — that info lives in the Item catalog
 * (ItemList) elsewhere. This keeps Inventory simple and focused on one job.
 */
export class Inventory {
  entries: InventoryEntry[];
  maxCapacity: number; // total combined quantity this inventory can ever hold

  constructor(entries: InventoryEntry[], maxCapacity: number) {
    this.entries = entries;
    this.maxCapacity = maxCapacity;
  }

  /** Returns how much of one item is currently held. 0 if none. */
  getQuantity(itemId: string): number {
    const entry = this.entries.find((e) => e.itemId === itemId);
    return entry ? entry.quantity : 0;
  }

  /** Returns the total quantity of ALL items combined (used to check maxCapacity). */
  getTotalQuantity(): number {
    return this.entries.reduce((sum, e) => sum + e.quantity, 0);
  }

  /**
   * Adds `amount` of an item. Won't exceed maxCapacity.
   * Returns true if it added successfully, false if there wasn't enough room.
   */
  addQuantity(itemId: string, amount: number): boolean {
    if (this.getTotalQuantity() + amount > this.maxCapacity) {
      return false; // not enough space
    }

    const entry = this.entries.find((e) => e.itemId === itemId);
    if (entry) {
      entry.quantity += amount;
    } else {
      this.entries.push(new InventoryEntry({ itemId, quantity: amount }));
    }
    return true;
  }

  /**
   * Removes `amount` of an item.
   * Returns true if it removed successfully, false if there wasn't enough to remove.
   */
  removeQuantity(itemId: string, amount: number): boolean {
    const entry = this.entries.find((e) => e.itemId === itemId);
    if (!entry || entry.quantity < amount) {
      return false; // not enough to remove
    }

    entry.quantity -= amount;
    return true;
  }

  /**
   * Grows an item by a given amount. This is really just addQuantity,
   * but named "grow" so it reads clearly when called from a "Grow" button.
   * The caller is responsible for looking up the item's growAmount
   * from the ItemList and passing it in.
   */
  grow(itemId: string, amount: number): boolean {
    return this.addQuantity(itemId, amount);
  }

  /** Removes every entry, emptying the inventory. maxCapacity is unaffected. */
  clear(): void {
    this.entries = [];
  }
}

/**
 * The ONE shared Inventory instance for the whole app (singleton).
 * Everyone imports this same instance instead of creating their own.
 */
export const inventory = new Inventory([], 50);
