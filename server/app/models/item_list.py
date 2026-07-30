from app.models.item import Item


class ItemList:
    """ItemList = the whole catalog of Items, plus CRUD methods."""

    def __init__(self, items: list[Item]):
        self.items = items

    def get_all(self) -> list[Item]:
        """Returns every item."""
        return self.items

    def create(self, name: str, image_url: str, grow_amount: int | None = None) -> Item:
        """Creates a new item (id is auto-generated) and adds it to the list."""
        item = Item(name=name, image_url=image_url, grow_amount=grow_amount)
        self.items.append(item)
        return item

    # UNUSED — no caller anywhere in the app today. Commented out, not
    # deleted, so it's easy to bring back later.
    # def get_by_id(self, item_id: str) -> Item | None:
    #     """Returns one item by id, or None if not found."""
    #     return next((item for item in self.items if item.id == item_id), None)

    # UNUSED — no caller anywhere in the app today. Commented out, not
    # deleted, so it's easy to bring back later.
    # def update(self, item_id: str, changes: dict) -> Item | None:
    #     """Updates an existing item by id with the given changes. Returns None if not found."""
    #     item = self.get_by_id(item_id)
    #     if item is None:
    #         return None
    #
    #     for key, value in changes.items():
    #         setattr(item, key, value)
    #     return item

    # UNUSED — no caller anywhere in the app today. Commented out, not
    # deleted, so it's easy to bring back later.
    # def delete(self, item_id: str) -> bool:
    #     """Deletes an item by id. Returns True if something was deleted."""
    #     item = self.get_by_id(item_id)
    #     if item is None:
    #         return False
    #
    #     self.items.remove(item)
    #     return True

    def clear(self) -> None:
        """Removes every item."""
        self.items = []


# The ONE shared ItemList instance for the whole app (singleton).
# Starts empty here — we seed it with sample items separately, in seed.py.
item_list = ItemList([])
