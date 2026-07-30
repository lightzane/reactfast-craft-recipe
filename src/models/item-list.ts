import { Item } from '@/models/item';

/**
 * ItemList = the whole catalog of Items, plus CRUD methods.
 * This is where the UI looks up an item's name/image/growAmount by id.
 */
export class ItemList {
  items: Item[];

  constructor(items: Item[]) {
    this.items = items;
  }

  /** Returns every item. */
  getAll(): Item[] {
    return this.items;
  }

  /** Creates a new item (id is auto-generated inside the Item constructor) and adds it to the list. */
  create(data: { name: string; imageUrl: string; growAmount?: number }): Item {
    const item = new Item(data);
    this.items.push(item);
    return item;
  }

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // /** Returns one item by id, or undefined if not found. */
  // getById(id: string): Item | undefined {
  //   return this.items.find((i) => i.id === id);
  // }

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // /**
  //  * Updates an existing item by id with the given changes.
  //  * Returns the updated item, or undefined if no item with that id exists.
  //  */
  // update(id: string, changes: Partial<Omit<Item, 'id'>>): Item | undefined {
  //   const item = this.getById(id);
  //   if (!item) {
  //     return undefined;
  //   }
  //
  //   Object.assign(item, changes);
  //   return item;
  // }

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // /**
  //  * Deletes an item by id.
  //  * Returns true if something was deleted, false if no item with that id existed.
  //  */
  // delete(id: string): boolean {
  //   const index = this.items.findIndex((i) => i.id === id);
  //   if (index === -1) {
  //     return false;
  //   }
  //
  //   this.items.splice(index, 1);
  //   return true;
  // }

  /** Removes every item. */
  clear(): void {
    this.items = [];
  }
}

/**
 * The ONE shared ItemList instance for the whole app (singleton).
 * Starts empty here — we seed it with sample items separately, in seed.ts.
 */
export const itemList = new ItemList([]);
