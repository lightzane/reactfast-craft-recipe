import { LucideCheck } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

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
import { cn } from '@/lib/utils';
import { type Item } from '@/models/item';
import { type Task } from '@/models/task';
import { ROUTE_NAMES } from '@/router/constants';
import { inventoryService } from '@/services/inventory-service';
import { itemService } from '@/services/item-service';
import { taskService } from '@/services/task-service';

// Per-item stagger delay, and how long each item's own enter/exit animation
// takes (matches the `duration-200` class used below) — used to time the
// actual list swap so it lands exactly when the last staggered item finishes.
const STAGGER_MS = 60;
const TRANSITION_MS = 200;

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [items, setItems] = useState<Item[]>([]);
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState<string | null>(null);
  const [turningIn, setTurningIn] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  // 'exiting': still showing the old 5 tasks, playing their exit animation.
  // 'entering': just swapped to the new 5 tasks, playing their enter animation.
  const [transitionPhase, setTransitionPhase] = useState<'idle' | 'exiting' | 'entering'>('idle');
  const pendingTimeouts = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      pendingTimeouts.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  function playSwapAnimation(oldTasks: Task[], newTasks: Task[]) {
    pendingTimeouts.current.forEach((id) => window.clearTimeout(id));
    pendingTimeouts.current = [];

    setTransitionPhase('exiting');
    const exitDuration = (oldTasks.length - 1) * STAGGER_MS + TRANSITION_MS;
    const exitTimeout = window.setTimeout(() => {
      setTasks(newTasks);
      setTransitionPhase('entering');
      const enterDuration = (newTasks.length - 1) * STAGGER_MS + TRANSITION_MS;
      const enterTimeout = window.setTimeout(() => setTransitionPhase('idle'), enterDuration);
      pendingTimeouts.current.push(enterTimeout);
    }, exitDuration);
    pendingTimeouts.current.push(exitTimeout);
  }

  async function refreshBoard() {
    const [allTasks, entries] = await Promise.all([
      taskService.getAll(),
      inventoryService.getAll(),
    ]);
    setQuantities(Object.fromEntries(entries.map((entry) => [entry.itemId, entry.quantity])));

    // The board fully regenerates once all 5 tasks are done — detect that
    // (no id in common with what's currently shown) and play the stagger
    // transition; otherwise it's just one task getting marked completed,
    // which the existing checkmark/dim treatment already handles smoothly.
    const isFullSwap =
      tasks.length > 0 && allTasks.every((task) => !tasks.some((t) => t.id === task.id));

    if (isFullSwap) {
      playSwapAnimation(tasks, allTasks);
    } else {
      setTasks(allTasks);
    }
  }

  async function loadData() {
    setLoading(true);
    try {
      const [allTasks, allItems, entries] = await Promise.all([
        taskService.getAll(),
        itemService.getAll(),
        inventoryService.getAll(),
      ]);

      setTasks(allTasks);
      setItems(allItems);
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

  function getItem(itemId: string): Item | undefined {
    return items.find((item) => item.id === itemId);
  }

  async function handleTurnIn(task: Task) {
    setTurningIn(true);
    try {
      await taskService.turnIn(task.id);
      // The board may have regenerated an entirely new set of 5 tasks, so
      // this needs a full refetch — not just an in-place patch of one task.
      await refreshBoard();
      setSelectedTaskId(null);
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
  const selectedItem = selectedTask ? getItem(selectedTask.itemId) : undefined;
  const selectedHave = selectedItem ? (quantities[selectedItem.id] ?? 0) : 0;
  const selectedCanTurnIn =
    !!selectedTask && !selectedTask.completed && selectedHave >= selectedTask.quantityRequired;

  return (
    <div className="p-4">
      <h2 className="mb-4 text-xl font-semibold">Tasks</h2>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(4.5rem,1fr))] gap-4">
        {tasks.map((task, index) => {
          const item = getItem(task.itemId);
          if (!item) return null;

          const have = quantities[item.id] ?? 0;

          return (
            <Tooltip key={task.id}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setSelectedTaskId(task.id)}
                  aria-label={item.name}
                  style={
                    transitionPhase !== 'idle'
                      ? { animationDelay: `${index * STAGGER_MS}ms` }
                      : undefined
                  }
                  className={cn(
                    'bg-card hover:border-primary relative flex aspect-square items-center justify-center rounded-lg border p-2 transition-colors',
                    transitionPhase === 'exiting' &&
                      'animate-out fade-out zoom-out-95 fill-mode-forwards duration-200',
                    transitionPhase === 'entering' &&
                      'animate-in fade-in zoom-in-95 fill-mode-forwards duration-200'
                  )}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className={cn('h-full w-full object-contain', task.completed && 'opacity-40')}
                  />
                  {task.completed ? (
                    <span className="ring-background absolute -top-2 -right-2 flex size-6 items-center justify-center rounded-full bg-green-600 ring-2 dark:bg-green-500">
                      <LucideCheck className="size-3.5 text-white" strokeWidth={3} />
                    </span>
                  ) : (
                    <Badge variant="default" className="absolute right-1 bottom-1">
                      {have}/{task.quantityRequired}
                    </Badge>
                  )}
                </button>
              </TooltipTrigger>
              <TooltipContent>{item.name}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      <Dialog
        open={selectedTask !== null}
        onOpenChange={(open) => !open && setSelectedTaskId(null)}
      >
        <DialogContent>
          {selectedTask && selectedItem && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedItem.name}</DialogTitle>
                <DialogDescription>
                  Turn in {selectedTask.quantityRequired} to complete this task.
                </DialogDescription>
              </DialogHeader>
              <img
                src={selectedItem.imageUrl}
                alt={selectedItem.name}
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
