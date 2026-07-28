import { type Inventory } from '@/models/inventory';
import { type Recipe } from '@/models/recipe';
import { recipeList } from '@/models/recipe-list';
import { Task } from '@/models/task';

const TASK_COUNT = 5;
const MIN_TASK_QUANTITY = 1;
const MAX_TASK_QUANTITY = 5;

/**
 * TaskBoard = the current set of 5 active Tasks, plus the logic
 * to complete them and refresh the board once all 5 are done.
 */
export class TaskBoard {
  tasks: Task[];

  constructor(tasks: Task[]) {
    this.tasks = tasks;
  }

  /**
   * Turns in a task by id: consumes its required quantity of the recipe's
   * output from the inventory and marks it completed. Throws if the
   * task/recipe can't be found or the inventory doesn't hold enough.
   */
  turnInTask(taskId: string, inventory: Inventory): void {
    const task = this.tasks.find((t) => t.id === taskId);
    if (!task) {
      throw new Error('Task not found.');
    }

    const recipe = recipeList.getById(task.recipeId);
    if (!recipe) {
      throw new Error('Recipe not found for this task.');
    }

    task.turnIn(inventory, recipe);
    this.checkAndRefresh();
  }

  /** True if all current tasks are completed. */
  allCompleted(): boolean {
    return this.tasks.length > 0 && this.tasks.every((t) => t.completed);
  }

  /** Picks TASK_COUNT random recipes from the RecipeList and replaces the board with new tasks. */
  generateNewTasks(): void {
    const allRecipes = recipeList.getAll();
    const randomRecipes = pickRandom(allRecipes, TASK_COUNT);

    this.tasks = randomRecipes.map(
      (recipe) =>
        new Task({
          recipeId: recipe.id,
          quantityRequired: randomInt(MIN_TASK_QUANTITY, MAX_TASK_QUANTITY),
        })
    );
  }

  /** If all tasks are completed, generate a fresh set. Call this after every completed craft. */
  checkAndRefresh(): void {
    if (this.allCompleted()) {
      this.generateNewTasks();
    }
  }

  /** Removes every task, emptying the board. */
  clear(): void {
    this.tasks = [];
  }
}

/** Picks `count` random items from an array, without repeating the same item twice. */
function pickRandom(items: Recipe[], count: number): Recipe[] {
  const shuffled = [...items].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

/** Picks a random whole number between min and max, inclusive. */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * The ONE shared TaskBoard instance for the whole app (singleton).
 * Starts empty — we call generateNewTasks() once recipes are seeded.
 */
export const taskBoard = new TaskBoard([]);
