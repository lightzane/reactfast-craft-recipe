from app.models.camel_model import CamelModel


class InventoryEntry(CamelModel):
    """InventoryEntry = one row: "this item, this quantity." Just data — no methods."""

    item_id: str
    quantity: int


class Inventory:
    """
    Inventory = the whole collection of InventoryEntry rows, plus the
    methods to manage them.

    It only ever manages QUANTITIES. It does not know an item's name,
    image, or grow_amount — that info lives in the Item catalog (ItemList)
    elsewhere. This keeps Inventory simple and focused on one job.
    """

    def __init__(self, entries: list[InventoryEntry], max_capacity: int):
        self.entries = entries
        self.max_capacity = max_capacity  # total combined quantity this inventory can ever hold

    def get_quantity(self, item_id: str) -> int:
        """Returns how much of one item is currently held. 0 if none."""
        entry = next((e for e in self.entries if e.item_id == item_id), None)
        return entry.quantity if entry else 0

    def get_total_quantity(self) -> int:
        """Returns the total quantity of ALL items combined (used to check max_capacity)."""
        return sum(e.quantity for e in self.entries)

    def add_quantity(self, item_id: str, amount: int) -> bool:
        """Adds `amount` of an item. Won't exceed max_capacity. Returns False if there wasn't enough room."""
        if self.get_total_quantity() + amount > self.max_capacity:
            return False

        entry = next((e for e in self.entries if e.item_id == item_id), None)
        if entry:
            entry.quantity += amount
        else:
            self.entries.append(InventoryEntry(item_id=item_id, quantity=amount))
        return True

    def remove_quantity(self, item_id: str, amount: int) -> bool:
        """Removes `amount` of an item. Returns False if there wasn't enough to remove."""
        entry = next((e for e in self.entries if e.item_id == item_id), None)
        if not entry or entry.quantity < amount:
            return False

        entry.quantity -= amount
        return True

    def grow(self, item_id: str, amount: int) -> bool:
        """
        Grows an item by a given amount. This is really just add_quantity,
        but named "grow" so it reads clearly when called from a "Grow" button.
        """
        return self.add_quantity(item_id, amount)

    def clear(self) -> None:
        """Removes every entry, emptying the inventory. max_capacity is unaffected."""
        self.entries = []


# The ONE shared Inventory instance for the whole app (singleton).
# Everyone imports this same instance instead of creating their own.
inventory = Inventory([], 50)
