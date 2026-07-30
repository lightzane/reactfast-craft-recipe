from fastapi import APIRouter, HTTPException

from app.models.camel_model import CamelModel
from app.models.inventory import inventory
from app.models.recipe import Recipe, RecipeIngredient
from app.models.recipe_list import recipe_list

router = APIRouter(prefix="/recipes", tags=["recipes"])


class CreateRecipeRequest(CamelModel):
    ingredients: list[RecipeIngredient]
    output_item_id: str
    output_quantity: int


# UNUSED — only needed by the commented-out update_recipe route below.
# Commented out, not deleted, so it's easy to bring back with it.
# class UpdateRecipeRequest(CamelModel):
#     ingredients: list[RecipeIngredient] | None = None
#     output_item_id: str | None = None
#     output_quantity: int | None = None


class CraftabilityResponse(CamelModel):
    has_ingredients: bool
    max_craftable: int


def _get_recipe_or_404(recipe_id: str) -> Recipe:
    recipe = recipe_list.get_by_id(recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found.")
    return recipe


@router.get("", response_model=list[Recipe])
def get_recipes():
    return recipe_list.get_all()


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.get("/{recipe_id}", response_model=Recipe)
# def get_recipe(recipe_id: str):
#     return _get_recipe_or_404(recipe_id)


@router.post("", response_model=Recipe)
def create_recipe(body: CreateRecipeRequest):
    return recipe_list.create(
        ingredients=body.ingredients,
        output_item_id=body.output_item_id,
        output_quantity=body.output_quantity,
    )


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.put("/{recipe_id}", response_model=Recipe)
# def update_recipe(recipe_id: str, body: UpdateRecipeRequest):
#     changes = body.model_dump(exclude_unset=True)
#     recipe = recipe_list.update(recipe_id, changes)
#     if recipe is None:
#         raise HTTPException(status_code=404, detail="Recipe not found.")
#     return recipe


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.delete("/{recipe_id}")
# def delete_recipe(recipe_id: str):
#     deleted = recipe_list.delete(recipe_id)
#     if not deleted:
#         raise HTTPException(status_code=404, detail="Recipe not found.")


@router.post("/{recipe_id}/craft")
def craft_recipe(recipe_id: str):
    recipe = _get_recipe_or_404(recipe_id)
    try:
        recipe.craft(inventory)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))


@router.get("/{recipe_id}/craftability", response_model=CraftabilityResponse)
def get_craftability(recipe_id: str):
    recipe = _get_recipe_or_404(recipe_id)
    return CraftabilityResponse(**recipe.get_craftability(inventory))
