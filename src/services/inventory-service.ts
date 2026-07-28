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

  async getQuantity(itemId: string): Promise<number> {
    if (apiConfig.isConnected()) {
      const entry = await http.get<InventoryEntry | null>(`/inventory/${itemId}`);
      return entry ? entry.quantity : 0;
    }
    return inventory.getQuantity(itemId);
  },

  async grow(itemId: string, amount: number): Promise<boolean> {
    if (apiConfig.isConnected()) {
      await http.post<void>(`/inventory/${itemId}/grow`, { amount });
      return true;
    }
    return inventory.grow(itemId, amount);
  },

  async getMaxCapacity(): Promise<number> {
    if (apiConfig.isConnected()) {
      return http.get<number>('/inventory/capacity');
    }
    return inventory.maxCapacity;
  },
};
