from app.models.recipe import Recipe, RecipeIngredient


class RecipeList:
    """
    RecipeList = the whole collection of Recipes, plus CRUD methods to
    create, read, update, and delete them.

    Users can add their own recipes on top of the sample ones we seed.
    """

    def __init__(self, recipes: list[Recipe]):
        self.recipes = recipes

    def get_all(self) -> list[Recipe]:
        """Returns every recipe."""
        return self.recipes

    def get_by_id(self, recipe_id: str) -> Recipe | None:
        """Returns one recipe by id, or None if not found."""
        return next((r for r in self.recipes if r.id == recipe_id), None)

    def create(
        self,
        ingredients: list[RecipeIngredient],
        output_item_id: str,
        output_quantity: int,
    ) -> Recipe:
        """Creates a new recipe (id is auto-generated) and adds it to the list."""
        recipe = Recipe(
            ingredients=ingredients,
            output_item_id=output_item_id,
            output_quantity=output_quantity,
        )
        self.recipes.append(recipe)
        return recipe

    # UNUSED — no caller anywhere in the app today. Commented out, not
    # deleted, so it's easy to bring back later.
    # def update(self, recipe_id: str, changes: dict) -> Recipe | None:
    #     """Updates an existing recipe by id with the given changes. Returns None if not found."""
    #     recipe = self.get_by_id(recipe_id)
    #     if recipe is None:
    #         return None
    #
    #     for key, value in changes.items():
    #         setattr(recipe, key, value)
    #     return recipe

    # UNUSED — no caller anywhere in the app today. Commented out, not
    # deleted, so it's easy to bring back later.
    # def delete(self, recipe_id: str) -> bool:
    #     """Deletes a recipe by id. Returns True if something was deleted."""
    #     recipe = self.get_by_id(recipe_id)
    #     if recipe is None:
    #         return False
    #
    #     self.recipes.remove(recipe)
    #     return True

    def clear(self) -> None:
        """Removes every recipe."""
        self.recipes = []


# The ONE shared RecipeList instance for the whole app (singleton).
# Starts empty here — we seed it with sample recipes separately, in seed.py.
recipe_list = RecipeList([])
