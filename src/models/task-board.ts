import { type Recipe } from '@/models/recipe';
import { recipeList } from '@/models/recipe-list';
import { Task } from '@/models/task';

const TASK_COUNT = 5;

/**
 * TaskBoard = the current set of 5 active Tasks, plus the logic
 * to complete them and refresh the board once all 5 are done.
 */
export class TaskBoard {
  tasks: Task[];

  constructor(tasks: Task[]) {
    this.tasks = tasks;
  }

  /** Marks a task as completed by its id. */
  completeTask(taskId: string): void {
    const task = this.tasks.find((t) => t.id === taskId);
    if (task) {
      task.completed = true;
    }
  }

  /** True if all current tasks are completed. */
  allCompleted(): boolean {
    return this.tasks.length > 0 && this.tasks.every((t) => t.completed);
  }

  /** Picks TASK_COUNT random recipes from the RecipeList and replaces the board with new tasks. */
  generateNewTasks(): void {
    const allRecipes = recipeList.getAll();
    const randomRecipes = pickRandom(allRecipes, TASK_COUNT);

    this.tasks = randomRecipes.map((recipe) => new Task({ recipeId: recipe.id }));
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

/**
 * The ONE shared TaskBoard instance for the whole app (singleton).
 * Starts empty — we call generateNewTasks() once recipes are seeded.
 */
export const taskBoard = new TaskBoard([]);
