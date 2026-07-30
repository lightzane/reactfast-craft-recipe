import { Recipe, type RecipeIngredient } from '@/models/recipe';

/**
 * RecipeList = the whole collection of Recipes, plus CRUD methods
 * to create, read, update, and delete them.
 *
 * Users can add their own recipes on top of the sample ones we seed.
 */
export class RecipeList {
  recipes: Recipe[];

  constructor(recipes: Recipe[]) {
    this.recipes = recipes;
  }

  /** Returns every recipe. */
  getAll(): Recipe[] {
    return this.recipes;
  }

  /** Returns one recipe by id, or undefined if not found. */
  getById(id: string): Recipe | undefined {
    return this.recipes.find((r) => r.id === id);
  }

  /** Creates a new recipe (id is auto-generated inside the Recipe constructor) and adds it to the list. */
  create(data: {
    ingredients: RecipeIngredient[];
    outputItemId: string;
    outputQuantity: number;
  }): Recipe {
    const recipe = new Recipe(data);
    this.recipes.push(recipe);
    return recipe;
  }

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // /**
  //  * Updates an existing recipe by id with the given changes.
  //  * Returns the updated recipe, or undefined if no recipe with that id exists.
  //  */
  // update(id: string, changes: Partial<Omit<Recipe, 'id'>>): Recipe | undefined {
  //   const recipe = this.getById(id);
  //   if (!recipe) {
  //     return undefined;
  //   }
  //
  //   Object.assign(recipe, changes);
  //   return recipe;
  // }

  // UNUSED — no caller anywhere in the app today. Commented out, not
  // deleted, so it's easy to bring back later.
  // /**
  //  * Deletes a recipe by id.
  //  * Returns true if something was deleted, false if no recipe with that id existed.
  //  */
  // delete(id: string): boolean {
  //   const index = this.recipes.findIndex((r) => r.id === id);
  //   if (index === -1) {
  //     return false;
  //   }
  //
  //   this.recipes.splice(index, 1);
  //   return true;
  // }

  /** Removes every recipe. */
  clear(): void {
    this.recipes = [];
  }
}

/**
 * The ONE shared RecipeList instance for the whole app (singleton).
 * Starts empty here — we seed it with sample recipes separately, in seed.ts.
 */
export const recipeList = new RecipeList([]);
