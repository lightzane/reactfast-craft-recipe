/**
 * Task = one row: "craft this recipe, and whether it's done yet."
 * Just data — no methods.
 */
export class Task {
  id: string;
  recipeId: string;
  completed: boolean;

  constructor(data: { recipeId: string; completed?: boolean }) {
    this.id = crypto.randomUUID();
    this.recipeId = data.recipeId;
    this.completed = data.completed ?? false;
  }
}
