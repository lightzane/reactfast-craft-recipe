import { inventory } from '@/models/inventory';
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

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async getById(id: string): Promise<Recipe | undefined> {
  //   if (apiConfig.isConnected()) {
  //     return http.get<Recipe>(`/recipes/${id}`);
  //   }
  //   return recipeList.getById(id);
  // },

  async create(data: {
    ingredients: RecipeIngredient[];
    outputItemId: string;
    outputQuantity: number;
  }): Promise<Recipe> {
    if (apiConfig.isConnected()) {
      return http.post<Recipe>('/recipes', data);
    }
    return recipeList.create(data);
  },

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async update(id: string, changes: Partial<Omit<Recipe, 'id'>>): Promise<Recipe | undefined> {
  //   if (apiConfig.isConnected()) {
  //     return http.put<Recipe>(`/recipes/${id}`, changes);
  //   }
  //   return recipeList.update(id, changes);
  // },

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // async delete(id: string): Promise<boolean> {
  //   if (apiConfig.isConnected()) {
  //     await http.delete<void>(`/recipes/${id}`);
  //     return true;
  //   }
  //   return recipeList.delete(id);
  // },

  /** Crafts a recipe: consumes its ingredients from the inventory, adds its output. Throws on failure. */
  async craft(id: string): Promise<void> {
    if (apiConfig.isConnected()) {
      await http.post<void>(`/recipes/${id}/craft`, {});
      return;
    }
    const recipe = recipeList.getById(id);
    if (!recipe) {
      throw new Error('Recipe not found.');
    }
    recipe.craft(inventory);
  },

  /**
   * Whether/how much this recipe can be crafted right now, in one round-trip
   * (mirrors Recipe.getCraftability — see its comment for why this is bundled
   * instead of separate canCraft/maxCraftable calls).
   */
  async getCraftability(id: string): Promise<{ hasIngredients: boolean; maxCraftable: number }> {
    if (apiConfig.isConnected()) {
      return http.get<{ hasIngredients: boolean; maxCraftable: number }>(
        `/recipes/${id}/craftability`
      );
    }
    const recipe = recipeList.getById(id);
    return recipe ? recipe.getCraftability(inventory) : { hasIngredients: false, maxCraftable: 0 };
  },
};
