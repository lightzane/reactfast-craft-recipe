import { inventory, InventoryEntry } from '@/models/inventory';
import { apiConfig } from '@/services/api-config';
import { http } from '@/services/http';

export const inventoryService = {
  async getAll(): Promise<InventoryEntry[]> {
    if (apiConfig.isConnected()) {
      return http.get<InventoryEntry[]>('/inventory');
    }
    return inventory.entries;
  },

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async getQuantity(itemId: string): Promise<number> {
  //   if (apiConfig.isConnected()) {
  //     const entry = await http.get<InventoryEntry | null>(`/inventory/${itemId}`);
  //     return entry ? entry.quantity : 0;
  //   }
  //   return inventory.getQuantity(itemId);
  // },

  /** Grows an item's quantity. Throws if the inventory doesn't have room for it. */
  async grow(itemId: string, amount: number): Promise<void> {
    if (apiConfig.isConnected()) {
      await http.post<void>(`/inventory/${itemId}/grow`, { amount });
      return;
    }
    const grew = inventory.grow(itemId, amount);
    if (!grew) {
      throw new Error('Inventory is full — not enough room to grow more.');
    }
  },

  async getMaxCapacity(): Promise<number> {
    if (apiConfig.isConnected()) {
      return http.get<number>('/inventory/capacity');
    }
    return inventory.maxCapacity;
  },
};
