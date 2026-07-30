import uuid

from pydantic import Field

from app.models.camel_model import CamelModel
from app.models.inventory import Inventory, InventoryEntry


class RecipeIngredient(CamelModel):
    """RecipeIngredient = one row: "this item, this many required." Just data — no methods."""

    item_id: str
    quantity_required: int


class Recipe(CamelModel):
    """
    Recipe = a craftable definition: what ingredients it needs, and what
    item (+ how much) it produces.

    craft() lives here (not on Inventory) — the recipe knows how to craft
    itself, given an inventory to check/consume from.

    Since crafted outputs are just regular Items too, a Recipe's output can
    itself be used as an ingredient in another Recipe — this is what makes
    crafting chains possible.
    """

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ingredients: list[RecipeIngredient]
    output_item_id: str
    output_quantity: int

    def can_craft(self, inventory: Inventory) -> bool:
        """Checks if the given inventory has enough of every required ingredient."""
        return all(
            inventory.get_quantity(ingredient.item_id) >= ingredient.quantity_required
            for ingredient in self.ingredients
        )

    def has_room_to_craft(self, inventory: Inventory) -> bool:
        """
        Checks if there's room for this recipe's output, accounting for the
        capacity its own ingredients would free up when consumed. Compares
        against the NET total (after removal, before adding) — not the
        current total — otherwise a craft that nets out fine could be rejected.
        """
        ingredient_total = sum(i.quantity_required for i in self.ingredients)
        net_total = (
            inventory.get_total_quantity() - ingredient_total + self.output_quantity
        )
        return net_total <= inventory.max_capacity

    def _apply_craft(self, inventory: Inventory) -> None:
        """Mutates the inventory for one craft. Only call once can_craft/has_room_to_craft are known true."""
        for ingredient in self.ingredients:
            inventory.remove_quantity(ingredient.item_id, ingredient.quantity_required)
        inventory.add_quantity(self.output_item_id, self.output_quantity)

    def craft(self, inventory: Inventory) -> None:
        """
        Attempts to craft this recipe: consumes ingredients, adds the output.
        Raises a descriptive error if ingredients are missing or there's no
        room — the router turns this into an HTTPException with the same
        message, so the failure reads the same way locally or remotely.
        """
        if not self.can_craft(inventory):
            raise ValueError("Not enough ingredients to craft this recipe.")
        if not self.has_room_to_craft(inventory):
            raise ValueError("Inventory is full — no room to craft this recipe.")
        self._apply_craft(inventory)

    def max_craftable(self, inventory: Inventory) -> int:
        """
        How many times this recipe could be crafted in a row right now,
        respecting both ingredients and capacity. Simulates against a
        disposable clone of the inventory using the same can_craft/
        has_room_to_craft checks craft() uses, so it can never drift from
        craft()'s own rules.
        """
        scratch = Inventory(
            [
                InventoryEntry(item_id=e.item_id, quantity=e.quantity)
                for e in inventory.entries
            ],
            inventory.max_capacity,
        )

        count = 0
        while self.can_craft(scratch) and self.has_room_to_craft(scratch):
            self._apply_craft(scratch)
            count += 1
        return count

    def get_craftability(self, inventory: Inventory) -> dict:
        """
        Everything the caller needs to decide whether/how much this recipe
        can be crafted, bundled into one call. can_craft() and
        max_craftable() are cheap to call separately in-process, but this
        is the one HTTP round-trip a client actually needs, instead of two.
        """
        return {
            "has_ingredients": self.can_craft(inventory),
            "max_craftable": self.max_craftable(inventory),
        }
