import { inventory } from '@/models/inventory';
import { itemList } from '@/models/item-list';
import { RecipeIngredient } from '@/models/recipe';
import { recipeList } from '@/models/recipe-list';
import { taskBoard } from '@/models/task-board';

/** Call this once when the app starts, to populate everything with sample data. */
export function seedData() {
  // --- Raw crops (growable) ---
  const wheat = itemList.create({
    name: 'Wheat',
    imageUrl: 'https://dodo.ac/np/images/9/93/Wheat_NH_Inv_Icon.png',
    growAmount: 3,
  });
  const tomato = itemList.create({
    name: 'Tomato',
    imageUrl: 'https://dodo.ac/np/images/c/cc/Tomato_NH_Inv_Icon.png',
    growAmount: 2,
  });
  const carrot = itemList.create({
    name: 'Carrot',
    imageUrl: 'https://dodo.ac/np/images/2/26/Carrot_NH_Inv_Icon.png',
    growAmount: 2,
  });
  const potato = itemList.create({
    name: 'Potato',
    imageUrl: 'https://dodo.ac/np/images/4/4a/Potato_NH_Inv_Icon.png',
    growAmount: 2,
  });
  const sugarcane = itemList.create({
    name: 'Sugarcane',
    imageUrl: 'https://dodo.ac/np/images/6/68/Sugarcane_NH_Inv_Icon.png',
    growAmount: 3,
  });
  const clumpOfWeeds = itemList.create({
    name: 'Clump of Weeds',
    imageUrl: 'https://dodo.ac/np/images/8/82/Clump_of_Weeds_NH_Icon.png',
    growAmount: 5,
  });
  const seaBass = itemList.create({
    name: 'Sea Bass',
    imageUrl: 'https://dodo.ac/np/images/7/7f/Sea_Bass_NH_Icon.png',
    growAmount: 1,
  });

  // --- Intermediate cooking ingredients (crafted, not growable) ---
  const flour = itemList.create({
    name: 'Flour',
    imageUrl: 'https://dodo.ac/np/images/4/46/Flour_NH_Inv_Icon.png',
  });
  const sugar = itemList.create({
    name: 'Sugar',
    imageUrl: 'https://dodo.ac/np/images/4/42/Sugar_NH_Inv_Icon.png',
  });
  const wholeWheatFlour = itemList.create({
    name: 'Whole-Wheat Flour',
    imageUrl: 'https://dodo.ac/np/images/b/b5/Whole-Wheat_Flour_NH_Inv_Icon.png',
  });
  const tomatoPuree = itemList.create({
    name: 'Tomato Puree',
    imageUrl: 'https://dodo.ac/np/images/5/5f/Tomato_Puree_NH_DIY_Icon.png',
  });

  // --- Final dishes ---
  const carrotPotage = itemList.create({
    name: 'Carrot Potage',
    imageUrl: 'https://dodo.ac/np/images/7/7f/Carrot_Potage_NH_DIY_Icon.png',
  });
  const gnocchiDiPatate = itemList.create({
    name: 'Gnocchi di Patate',
    imageUrl: 'https://dodo.ac/np/images/2/2d/Gnocchi_di_Patate_NH_DIY_Icon.png',
  });
  const snackBread = itemList.create({
    name: 'Snack Bread',
    imageUrl: 'https://dodo.ac/np/images/5/5b/Snack_Bread_NH_DIY_Icon.png',
  });
  const organicBread = itemList.create({
    name: 'Organic Bread',
    imageUrl: 'https://dodo.ac/np/images/1/19/Organic_Bread_NH_DIY_Icon.png',
  });
  const grilledSeaBassWithHerbs = itemList.create({
    name: 'Grilled sea bass with herbs',
    imageUrl: 'https://dodo.ac/np/images/6/65/Grilled_Sea_Bass_with_Herbs_NH_DIY_Icon.png',
  });

  // --- Recipes: raw -> intermediate (4), matching real ACNH cooking recipes ---
  recipeList.create({
    name: flour.name,
    imageUrl: flour.imageUrl,
    ingredients: [new RecipeIngredient({ itemId: wheat.id, quantityRequired: 5 })],
    outputItemId: flour.id,
    outputQuantity: 10,
  });

  recipeList.create({
    name: sugar.name,
    imageUrl: sugar.imageUrl,
    ingredients: [new RecipeIngredient({ itemId: sugarcane.id, quantityRequired: 5 })],
    outputItemId: sugar.id,
    outputQuantity: 10,
  });

  recipeList.create({
    name: wholeWheatFlour.name,
    imageUrl: wholeWheatFlour.imageUrl,
    ingredients: [new RecipeIngredient({ itemId: wheat.id, quantityRequired: 5 })],
    outputItemId: wholeWheatFlour.id,
    outputQuantity: 10,
  });

  recipeList.create({
    name: tomatoPuree.name,
    imageUrl: tomatoPuree.imageUrl,
    ingredients: [new RecipeIngredient({ itemId: tomato.id, quantityRequired: 3 })],
    outputItemId: tomatoPuree.id,
    outputQuantity: 3,
  });

  // --- Recipes: intermediate -> final dish (4), matching real ACNH cooking recipes ---
  recipeList.create({
    name: carrotPotage.name,
    imageUrl: carrotPotage.imageUrl,
    ingredients: [
      new RecipeIngredient({ itemId: flour.id, quantityRequired: 1 }),
      new RecipeIngredient({ itemId: carrot.id, quantityRequired: 2 }),
    ],
    outputItemId: carrotPotage.id,
    outputQuantity: 1,
  });

  recipeList.create({
    name: gnocchiDiPatate.name,
    imageUrl: gnocchiDiPatate.imageUrl,
    ingredients: [
      new RecipeIngredient({ itemId: flour.id, quantityRequired: 2 }),
      new RecipeIngredient({ itemId: potato.id, quantityRequired: 3 }),
    ],
    outputItemId: gnocchiDiPatate.id,
    outputQuantity: 1,
  });

  recipeList.create({
    name: snackBread.name,
    imageUrl: snackBread.imageUrl,
    ingredients: [
      new RecipeIngredient({ itemId: flour.id, quantityRequired: 3 }),
      new RecipeIngredient({ itemId: sugar.id, quantityRequired: 1 }),
    ],
    outputItemId: snackBread.id,
    outputQuantity: 1,
  });

  recipeList.create({
    name: organicBread.name,
    imageUrl: organicBread.imageUrl,
    ingredients: [new RecipeIngredient({ itemId: wholeWheatFlour.id, quantityRequired: 3 })],
    outputItemId: organicBread.id,
    outputQuantity: 1,
  });

  recipeList.create({
    name: grilledSeaBassWithHerbs.name,
    imageUrl: grilledSeaBassWithHerbs.imageUrl,
    ingredients: [
      new RecipeIngredient({ itemId: seaBass.id, quantityRequired: 1 }),
      new RecipeIngredient({ itemId: clumpOfWeeds.id, quantityRequired: 5 }),
    ],
    outputItemId: grilledSeaBassWithHerbs.id,
    outputQuantity: 1,
  });

  // --- Starter inventory: a small head start of raw crops ---
  inventory.addQuantity(wheat.id, 5);
  inventory.addQuantity(tomato.id, 5);
  inventory.addQuantity(carrot.id, 4);
  inventory.addQuantity(potato.id, 4);
  inventory.addQuantity(sugarcane.id, 4);

  // --- Kick off the first set of 5 random tasks ---
  taskBoard.generateNewTasks();
}

/**
 * Wipes the local in-memory sample data (items, recipes, inventory, tasks).
 * Call this when connecting to a FastAPI backend, so the local demo data
 * doesn't linger in memory or resurface if the user later disconnects.
 */
export function clearLocalData() {
  itemList.clear();
  recipeList.clear();
  inventory.clear();
  taskBoard.clear();
}
