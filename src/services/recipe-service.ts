import { Recipe, RecipeIngredient } from '@/models/recipe';
import { recipeList } from '@/models/recipe-list';
import { apiConfig } from '@/services/api-config';
import { http } from '@/services/http';

export const recipeService = {
  async getAll(): Promise<Recipe[]> {
    if (apiConfig.isConnected()) {
      return http.get<Recipe[]>('/recipes');
    }
    return recipeList.getAll();
  },

  async getById(id: string): Promise<Recipe | undefined> {
    if (apiConfig.isConnected()) {
      return http.get<Recipe>(`/recipes/${id}`);
    }
    return recipeList.getById(id);
  },

  async create(data: {
    name: string;
    imageUrl: string;
    ingredients: RecipeIngredient[];
    outputItemId: string;
    outputQuantity: number;
  }): Promise<Recipe> {
    if (apiConfig.isConnected()) {
      return http.post<Recipe>('/recipes', data);
    }
    return recipeList.create(data);
  },

  async update(id: string, changes: Partial<Omit<Recipe, 'id'>>): Promise<Recipe | undefined> {
    if (apiConfig.isConnected()) {
      return http.put<Recipe>(`/recipes/${id}`, changes);
    }
    return recipeList.update(id, changes);
  },

  async delete(id: string): Promise<boolean> {
    if (apiConfig.isConnected()) {
      await http.delete<void>(`/recipes/${id}`);
      return true;
    }
    return recipeList.delete(id);
  },
};
