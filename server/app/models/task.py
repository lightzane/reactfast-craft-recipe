import uuid

from pydantic import Field

from app.models.camel_model import CamelModel
from app.models.inventory import Inventory


class Task(CamelModel):
    """
    Task = "turn in this many of this item, and whether that's done yet."

    References an Item directly (not a Recipe) — the item could be a raw
    material (grown) or a crafted good (crafted via some Recipe); a Task
    doesn't care which, it only cares whether the inventory holds enough.
    quantity_required is the task's own order size — independent of how
    much a single grow/craft produces, so turning one in can take several
    of either.
    """

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    item_id: str
    quantity_required: int
    completed: bool = False

    def can_turn_in(self, inventory: Inventory) -> bool:
        """Checks if the inventory currently holds enough of the item to turn this in."""
        return inventory.get_quantity(self.item_id) >= self.quantity_required

    def turn_in(self, inventory: Inventory) -> None:
        """
        Turns in this task: removes quantity_required of the item from the
        inventory and marks the task completed. Raises a descriptive error
        if it's already completed or the inventory doesn't hold enough.
        """
        if self.completed:
            raise ValueError("This task has already been turned in.")
        if not self.can_turn_in(inventory):
            raise ValueError(f"Not enough of this item to turn in — need {self.quantity_required}.")

        inventory.remove_quantity(self.item_id, self.quantity_required)
        self.completed = True
