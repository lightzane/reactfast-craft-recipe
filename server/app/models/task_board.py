import random

from app.models.inventory import Inventory
from app.models.item import Item
from app.models.item_list import item_list
from app.models.task import Task

TASK_COUNT = 5
MIN_TASK_QUANTITY = 1
MAX_TASK_QUANTITY = 5


class TaskBoard:
    """TaskBoard = the current set of 5 active Tasks, plus the logic to complete them and refresh the board once all 5 are done."""

    def __init__(self, tasks: list[Task]):
        self.tasks = tasks

    def turn_in_task(self, task_id: str, inventory: Inventory) -> None:
        """
        Turns in a task by id: consumes its required quantity from the
        inventory and marks it completed. Raises if the task can't be
        found or the inventory doesn't hold enough.
        """
        task = next((t for t in self.tasks if t.id == task_id), None)
        if task is None:
            raise ValueError("Task not found.")

        task.turn_in(inventory)
        self.check_and_refresh()

    def all_completed(self) -> bool:
        """True if all current tasks are completed."""
        return len(self.tasks) > 0 and all(t.completed for t in self.tasks)

    def generate_new_tasks(self) -> None:
        """
        Picks TASK_COUNT random items from the ItemList and replaces the
        board with new tasks — pulls from every item (raw materials AND
        crafted goods alike), since a Task just needs an item to be
        obtainable somehow.
        """
        all_items = item_list.get_all()
        random_items = _pick_random(all_items, TASK_COUNT)

        self.tasks = [
            Task(
                item_id=item.id,
                quantity_required=random.randint(MIN_TASK_QUANTITY, MAX_TASK_QUANTITY),
            )
            for item in random_items
        ]

    def check_and_refresh(self) -> None:
        """If all tasks are completed, generate a fresh set. Call this after every completed craft."""
        if self.all_completed():
            self.generate_new_tasks()

    def clear(self) -> None:
        """Removes every task, emptying the board."""
        self.tasks = []


def _pick_random(items: list[Item], count: int) -> list[Item]:
    """Picks `count` random items from a list, without repeating the same item twice."""
    return random.sample(items, min(count, len(items)))


# The ONE shared TaskBoard instance for the whole app (singleton).
# Starts empty — we call generate_new_tasks() once items are seeded.
task_board = TaskBoard([])
