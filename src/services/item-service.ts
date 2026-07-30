import { Item } from '@/models/item';
import { itemList } from '@/models/item-list';
import { apiConfig } from '@/services/api-config';
import { http } from '@/services/http';

/**
 * itemService presents the SAME interface as itemList (getAll, create, etc.)
 * but decides, per call, whether to hit a real FastAPI server or the
 * local in-memory ItemList. The rest of the app never needs to know which.
 */
export const itemService = {
  async getAll(): Promise<Item[]> {
    if (apiConfig.isConnected()) {
      return http.get<Item[]>('/items');
    }
    return itemList.getAll();
  },

  async create(data: { name: string; imageUrl: string; growAmount?: number }): Promise<Item> {
    if (apiConfig.isConnected()) {
      return http.post<Item>('/items', data);
    }
    return itemList.create(data);
  },

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async getById(id: string): Promise<Item | undefined> {
  //   if (apiConfig.isConnected()) {
  //     return http.get<Item>(`/items/${id}`);
  //   }
  //   return itemList.getById(id);
  // },

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async update(id: string, changes: Partial<Omit<Item, 'id'>>): Promise<Item | undefined> {
  //   if (apiConfig.isConnected()) {
  //     return http.put<Item>(`/items/${id}`, changes);
  //   }
  //   return itemList.update(id, changes);
  // },

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async delete(id: string): Promise<boolean> {
  //   if (apiConfig.isConnected()) {
  //     await http.delete<void>(`/items/${id}`);
  //     return true;
  //   }
  //   return itemList.delete(id);
  // },
};
