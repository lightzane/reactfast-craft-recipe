import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';

import { EmptyState } from '@/components/empty-state';
import { ErrorDialog } from '@/components/error-dialog';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { type Recipe } from '@/models/recipe';
import { type Task } from '@/models/task';
import { ROUTE_NAMES } from '@/router/constants';
import { inventoryService } from '@/services/inventory-service';
import { recipeService } from '@/services/recipe-service';
import { taskService } from '@/services/task-service';

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [turningIn, setTurningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function refreshBoard() {
    const [allTasks, entries] = await Promise.all([
      taskService.getAll(),
      inventoryService.getAll(),
    ]);
    setTasks(allTasks);
    setQuantities(Object.fromEntries(entries.map((entry) => [entry.itemId, entry.quantity])));
  }

  async function loadData() {
    setLoading(true);
    try {
      const [allTasks, allRecipes, entries] = await Promise.all([
        taskService.getAll(),
        recipeService.getAll(),
        inventoryService.getAll(),
      ]);

      setTasks(allTasks);
      setRecipes(allRecipes);
      setQuantities(Object.fromEntries(entries.map((entry) => [entry.itemId, entry.quantity])));
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to load tasks.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function getRecipe(recipeId: string): Recipe | undefined {
    return recipes.find((recipe) => recipe.id === recipeId);
  }

  async function handleTurnIn(task: Task) {
    setTurningIn(true);
    try {
      await taskService.turnIn(task.id);
      // The board may have regenerated an entirely new set of 5 tasks, so
      // this needs a full refetch — not just an in-place patch of one task.
      await refreshBoard();
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : 'Failed to turn in task.');
    }
    setTurningIn(false);
  }

  if (loading) {
    return <div className="p-4">Loading...</div>;
  }

  if (tasks.length === 0) {
    return (
      <div className="p-4">
        <h2 className="mb-4 text-xl font-semibold">Tasks</h2>
        <EmptyState
          message="No tasks yet. Load sample data to get started."
          actionLabel="Go to Settings"
          actionTo={`/${ROUTE_NAMES.settings}`}
        />
        <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
      </div>
    );
  }

  const selectedTask = tasks.find((task) => task.id === selectedTaskId) ?? null;
  const selectedRecipe = selectedTask ? getRecipe(selectedTask.recipeId) : undefined;
  const selectedHave = selectedRecipe ? (quantities[selectedRecipe.outputItemId] ?? 0) : 0;
  const selectedCanTurnIn =
    !!selectedTask && !selectedTask.completed && selectedHave >= selectedTask.quantityRequired;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold">Tasks</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-4">
        {tasks.map((task) => {
          const recipe = getRecipe(task.recipeId);
          if (!recipe) return null;

          const have = quantities[recipe.outputItemId] ?? 0;

          return (
            <Tooltip key={task.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setSelectedTaskId(task.id)}
                  aria-label={recipe.name}
                  className="bg-card hover:border-primary relative flex aspect-square items-center justify-center rounded-lg border p-2 transition-colors"
                >
                  <img
                    src={recipe.imageUrl}
                    alt={recipe.name}
                    className={`h-full w-full object-contain ${task.completed ? 'opacity-40' : ''}`}
                  />
                  {task.completed ? (
                    <span className="ring-background absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-green-600 ring-2 dark:bg-green-500">
                      <Check className="size-3.5 text-white" strokeWidth={3} />
                    </span>
                  ) : (
                    <Badge variant="default" className="absolute right-1 bottom-1">
                      {have}/{task.quantityRequired}
                    </Badge>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>{recipe.name}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <Dialog
        open={selectedTask !== null}
        onOpenChange={(open) => !open && setSelectedTaskId(null)}
      >
        <DialogContent>
          {selectedTask && selectedRecipe && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedRecipe.name}</DialogTitle>
                <DialogDescription>
                  Turn in {selectedTask.quantityRequired} to complete this task.
                </DialogDescription>
              </DialogHeader>
              <img
                src={selectedRecipe.imageUrl}
                alt={selectedRecipe.name}
                className="mx-auto h-32 w-32 object-contain"
              />
              <DialogFooter className="items-center sm:justify-between">
                <span className="text-muted-foreground text-sm">
                  You have {selectedHave} · need {selectedTask.quantityRequired}
                </span>
                <Button
                  disabled={!selectedCanTurnIn || turningIn}
                  onClick={() => handleTurnIn(selectedTask)}
                >
                  {selectedTask.completed ? 'Turned In' : 'Turn In'}
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <ErrorDialog message={errorMessage} onClose={() => setErrorMessage(null)} />
    </div>
  );
}
