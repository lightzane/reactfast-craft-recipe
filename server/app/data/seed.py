from app.models.inventory import inventory
from app.models.item_list import item_list
from app.models.recipe import RecipeIngredient
from app.models.recipe_list import recipe_list
from app.models.task_board import task_board


def seed_data() -> None:
    """Call this once when the app starts, to populate everything with sample data."""

    # --- Raw crops (growable) ---
    wheat = item_list.create(
        name="Wheat",
        image_url="https://dodo.ac/np/images/9/93/Wheat_NH_Inv_Icon.png",
        grow_amount=3,
    )
    tomato = item_list.create(
        name="Tomato",
        image_url="https://dodo.ac/np/images/c/cc/Tomato_NH_Inv_Icon.png",
        grow_amount=2,
    )
    carrot = item_list.create(
        name="Carrot",
        image_url="https://dodo.ac/np/images/2/26/Carrot_NH_Inv_Icon.png",
        grow_amount=2,
    )
    potato = item_list.create(
        name="Potato",
        image_url="https://dodo.ac/np/images/4/4a/Potato_NH_Inv_Icon.png",
        grow_amount=2,
    )
    sugarcane = item_list.create(
        name="Sugarcane",
        image_url="https://dodo.ac/np/images/6/68/Sugarcane_NH_Inv_Icon.png",
        grow_amount=3,
    )
    cherry = item_list.create(
        name="Cherry",
        image_url="https://dodo.ac/np/images/9/96/Cherry_NH_Inv_Icon.png",
        grow_amount=2,
    )
    peach = item_list.create(
        name="Peach",
        image_url="https://dodo.ac/np/images/4/4e/Peach_NH_Inv_Icon.png",
        grow_amount=1,
    )
    clump_of_weeds = item_list.create(
        name="Clump of Weeds",
        image_url="https://dodo.ac/np/images/d/d4/Clump_of_Weeds_NH_Inv_Icon.png",
        grow_amount=5,
    )
    manila_clam = item_list.create(
        name="Manila Clam",
        image_url="https://dodo.ac/np/images/c/c4/Manila_Clam_NH_Inv_Icon.png",
        grow_amount=10,
    )
    red_snapper = item_list.create(
        name="Red Snapper",
        image_url="https://dodo.ac/np/images/c/c1/Red_Snapper_NH_Icon.png",
        grow_amount=1,
    )
    sea_bass = item_list.create(
        name="Sea Bass",
        image_url="https://dodo.ac/np/images/7/7f/Sea_Bass_NH_Icon.png",
        grow_amount=1,
    )

    # --- Intermediate cooking ingredients (crafted, not growable) ---
    flour = item_list.create(
        name="Flour",
        image_url="https://dodo.ac/np/images/4/46/Flour_NH_Inv_Icon.png",
    )
    sugar = item_list.create(
        name="Sugar",
        image_url="https://dodo.ac/np/images/4/42/Sugar_NH_Inv_Icon.png",
    )
    whole_wheat_flour = item_list.create(
        name="Whole-Wheat Flour",
        image_url="https://dodo.ac/np/images/b/b5/Whole-Wheat_Flour_NH_Inv_Icon.png",
    )
    tomato_puree = item_list.create(
        name="Tomato Puree",
        image_url="https://dodo.ac/np/images/5/5f/Tomato_Puree_NH_DIY_Icon.png",
    )

    # --- Final dishes ---
    carrot_potage = item_list.create(
        name="Carrot Potage",
        image_url="https://dodo.ac/np/images/7/7f/Carrot_Potage_NH_DIY_Icon.png",
    )
    gnocchi_di_patate = item_list.create(
        name="Gnocchi di Patate",
        image_url="https://dodo.ac/np/images/2/2d/Gnocchi_di_Patate_NH_DIY_Icon.png",
    )
    snack_bread = item_list.create(
        name="Snack Bread",
        image_url="https://dodo.ac/np/images/5/5b/Snack_Bread_NH_DIY_Icon.png",
    )
    organic_bread = item_list.create(
        name="Organic Bread",
        image_url="https://dodo.ac/np/images/1/19/Organic_Bread_NH_DIY_Icon.png",
    )
    pesceAllAcquaPazza = item_list.create(
        name="Pesce all'acqua pazza",
        image_url="https://dodo.ac/np/images/d/d2/Pesce_All%27acqua_Pazza_NH_DIY_Icon.png",
    )
    grilled_sea_bass_with_herbs = item_list.create(
        name="Grilled sea bass with herbs",
        image_url="https://dodo.ac/np/images/6/65/Grilled_Sea_Bass_with_Herbs_NH_DIY_Icon.png",
    )
    pancake = item_list.create(
        name="Pancake", image_url="https://dodo.ac/np/images/c/c0/Pancakes_NH_Icon.png"
    )
    cherry_jam = item_list.create(
        name="Cherry Jam",
        image_url="https://dodo.ac/np/images/0/04/Cherry_Jam_NH_Icon.png",
    )
    cherry_pie = item_list.create(
        name="Cherry Pie",
        image_url="https://dodo.ac/np/images/5/5a/Cherry_Pie_NH_Icon.png",
    )
    cherry_tart = item_list.create(
        name="Cherry Tart",
        image_url="https://dodo.ac/np/images/a/a8/Cherry_Tart_NH_Icon.png",
    )
    peach_pie = item_list.create(
        name="Peach Pie",
        image_url="https://dodo.ac/np/images/d/de/Peach_Pie_NH_Icon.png",
    )
    peach_tart = item_list.create(
        name="Peach Tart",
        image_url="https://dodo.ac/np/images/1/14/Peach_Tart_NH_Icon.png",
    )

    # --- Recipes: raw -> intermediate (4), matching real ACNH cooking recipes ---
    recipe_list.create(
        name=flour.name,
        image_url=flour.image_url,
        ingredients=[RecipeIngredient(item_id=wheat.id, quantity_required=5)],
        output_item_id=flour.id,
        output_quantity=10,
    )

    recipe_list.create(
        name=sugar.name,
        image_url=sugar.image_url,
        ingredients=[RecipeIngredient(item_id=sugarcane.id, quantity_required=5)],
        output_item_id=sugar.id,
        output_quantity=10,
    )

    recipe_list.create(
        name=whole_wheat_flour.name,
        image_url=whole_wheat_flour.image_url,
        ingredients=[RecipeIngredient(item_id=wheat.id, quantity_required=5)],
        output_item_id=whole_wheat_flour.id,
        output_quantity=10,
    )

    recipe_list.create(
        name=tomato_puree.name,
        image_url=tomato_puree.image_url,
        ingredients=[RecipeIngredient(item_id=tomato.id, quantity_required=3)],
        output_item_id=tomato_puree.id,
        output_quantity=3,
    )

    # --- Recipes: intermediate -> final dish, matching real ACNH cooking recipes ---
    recipe_list.create(
        name=carrot_potage.name,
        image_url=carrot_potage.image_url,
        ingredients=[
            RecipeIngredient(item_id=flour.id, quantity_required=1),
            RecipeIngredient(item_id=carrot.id, quantity_required=2),
        ],
        output_item_id=carrot_potage.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=gnocchi_di_patate.name,
        image_url=gnocchi_di_patate.image_url,
        ingredients=[
            RecipeIngredient(item_id=flour.id, quantity_required=2),
            RecipeIngredient(item_id=potato.id, quantity_required=3),
        ],
        output_item_id=gnocchi_di_patate.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=snack_bread.name,
        image_url=snack_bread.image_url,
        ingredients=[
            RecipeIngredient(item_id=flour.id, quantity_required=3),
            RecipeIngredient(item_id=sugar.id, quantity_required=1),
        ],
        output_item_id=snack_bread.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=organic_bread.name,
        image_url=organic_bread.image_url,
        ingredients=[
            RecipeIngredient(item_id=whole_wheat_flour.id, quantity_required=3)
        ],
        output_item_id=organic_bread.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=pesceAllAcquaPazza.name,
        image_url=pesceAllAcquaPazza.image_url,
        ingredients=[
            RecipeIngredient(item_id=red_snapper.id, quantity_required=1),
            RecipeIngredient(item_id=tomato.id, quantity_required=1),
            RecipeIngredient(item_id=manila_clam.id, quantity_required=1),
        ],
        output_item_id=pesceAllAcquaPazza.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=grilled_sea_bass_with_herbs.name,
        image_url=grilled_sea_bass_with_herbs.image_url,
        ingredients=[
            RecipeIngredient(item_id=sea_bass.id, quantity_required=1),
            RecipeIngredient(item_id=clump_of_weeds.id, quantity_required=5),
        ],
        output_item_id=grilled_sea_bass_with_herbs.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=pancake.name,
        image_url=pancake.image_url,
        ingredients=[
            RecipeIngredient(item_id=flour.id, quantity_required=2),
            RecipeIngredient(item_id=sugar.id, quantity_required=2),
        ],
        output_item_id=pancake.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=cherry_jam.name,
        image_url=cherry_jam.image_url,
        ingredients=[RecipeIngredient(itemId=cherry.id, quantityRequired=3)],
        output_item_id=cherry_jam.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=cherry_pie.name,
        image_url=cherry_pie.image_url,
        ingredients=[
            RecipeIngredient(itemId=flour.id, quantityRequired=3),
            RecipeIngredient(itemId=sugar.id, quantityRequired=2),
            RecipeIngredient(itemId=cherry.id, quantityRequired=2),
        ],
        output_item_id=cherry_pie.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=cherry_tart.name,
        image_url=cherry_tart.image_url,
        ingredients=[
            RecipeIngredient(itemId=flour.id, quantityRequired=1),
            RecipeIngredient(itemId=sugar.id, quantityRequired=1),
            RecipeIngredient(itemId=cherry.id, quantityRequired=1),
        ],
        output_item_id=cherry_tart.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=peach_pie.name,
        image_url=peach_pie.image_url,
        ingredients=[
            RecipeIngredient(itemId=flour.id, quantityRequired=3),
            RecipeIngredient(itemId=sugar.id, quantityRequired=2),
            RecipeIngredient(itemId=peach.id, quantityRequired=2),
        ],
        output_item_id=peach_pie.id,
        output_quantity=1,
    )

    recipe_list.create(
        name=peach_tart.name,
        image_url=peach_tart.image_url,
        ingredients=[
            RecipeIngredient(itemId=flour.id, quantityRequired=1),
            RecipeIngredient(itemId=sugar.id, quantityRequired=1),
            RecipeIngredient(itemId=peach.id, quantityRequired=1),
        ],
        output_item_id=peach_tart.id,
        output_quantity=1,
    )

    # --- Starter inventory: a small head start of raw crops ---
    inventory.add_quantity(wheat.id, 5)
    inventory.add_quantity(tomato.id, 5)
    inventory.add_quantity(carrot.id, 4)
    inventory.add_quantity(potato.id, 4)
    inventory.add_quantity(sugarcane.id, 4)

    # --- Kick off the first set of 5 random tasks ---
    task_board.generate_new_tasks()


def clear_data() -> None:
    """Wipes all in-memory data (items, recipes, inventory, tasks)."""
    item_list.clear()
    recipe_list.clear()
    inventory.clear()
    task_board.clear()
