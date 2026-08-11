# FastAPI Zero to Hero

Welcome! This course assumes you've written maybe a day or two of plain
Python — you know what a variable, a function, and a class are, and that's
about it. You've never touched FastAPI, or built a web server of any kind.
That's exactly who this is for.

**How this works:**

- Every lesson adds one small thing. You'll never write more than ~15 lines
  of new code in one step.
- You test everything through your browser, at a page called `/docs` — no
  new tools, no testing frameworks, nothing else to install.
- We build the _happy path_ first — code that assumes everything goes right.
  Later, once you've actually seen something break, we go back and fix it
  properly. That's not us being lazy — that's the normal way real software
  gets built: make it work, then make it correct.
- The finished result of this course is the **exact same server** already
  sitting in this `server/` folder. If you ever get stuck, the answer is
  right there in `app/`.
- At the very end, we connect this server to an already-built game (the
  React frontend elsewhere in this repo) and watch it come alive. We won't
  touch that frontend at all until then — it's the reward for finishing.

Let's go.

---

## Part 0 — Setup

### Step 1: Install `uv` and Python

`uv` is a tool that manages Python versions and project dependencies for
you — think of it as one tool that replaces several older, fiddlier ones.

```bash
# macOS
brew install uv

uv python install 3.14
```

### Step 2: Create the project

```bash
mkdir my-server && cd my-server
uv init --no-package
uv add "fastapi[standard]"
```

<!-- uv add "fastapi[standard-no-fastapi-cloud-cli]" -->

`uv init` creates a minimal Python project. `uv add` installs FastAPI itself,
plus everything FastAPI needs to actually run a server (that's what
`standard` pulls in).

> 💡 **Why `--no-package`?** By default, `uv init` sets your project up to be
> built and distributed as an installable Python package — a `src/`
> layout, plus `[build-system]`/`[project.scripts]` in `pyproject.toml`.
> None of that applies here: we're running a server, not publishing a
> package, and that build step actively gets in the way once we start
> deleting/moving files. `--no-package` skips all of it and gives you a
> plain `main.py` at the project root instead.

`uv init` also drops a placeholder `main.py` in your project root, with a
throwaway `print("Hello from my-server!")` — that's not ours, delete it:

```bash
rm main.py
```

We're about to create our own `main.py` in a moment, inside an `app/`
folder instead of the project root — keeping application code separate
from project config files (`pyproject.toml`, `README.md`, etc.) that also
live at the root.

### Step 3: The smallest possible server

Create `app/main.py`:

```python
from fastapi import FastAPI

app = FastAPI()


@app.get("/health")
def health():
    return {"healthy": "ok"}
```

> 💡 **Why `@app.get(...)`?** This is a _decorator_ — it tells FastAPI
> "when someone visits this URL with a GET request, run the function right
> below me, and send back whatever it returns." You'll see this pattern
> constantly from here on.

### ✅ Try it

```bash
uv run fastapi dev app/main.py
```

Open **http://localhost:8000/docs** in your browser. That page — Swagger
UI — is generated automatically from your code. You didn't write a single
line of HTML. Click on `GET /health`, click **Try it out**, click
**Execute**. You should see `{"healthy": "ok"}` come back.

That's your whole test loop for this entire course: write code → save →
`/docs` → **Try it out** → **Execute** → look at the response.

Typing `app/main.py` at the end of that command every single time gets old
fast. Tell `uv`/FastAPI where your app lives once, in `pyproject.toml`:

```toml
[tool.fastapi]
entrypoint = "app.main:app"
```

(`app.main:app` means "the `app` variable inside `app/main.py`" — dots
for folders, a colon before the variable name.) From now on, just:

```bash
uv run fastapi dev
```

### ✅ Try it

Stop the server (`ctrl+C`) and restart it with the shorter command above —
same result, no path needed.

---

## Part 1 — Items

An `Item` is anything in the game — a raw ingredient like Wheat, or a
finished dish like Bread. Let's model it.

Here's the ER diagram for the whole app — it'll grow one entity at a time
as each new Part adds a model. Right now, there's just one table:

```mermaid
erDiagram
    ITEM {
        string id PK
        string name
        string image_url
        int grow_amount "optional, raw materials only"
    }
```

### Step 4: The `Item` model

Create `app/models/item.py`:

```python
import uuid


class Item:
    def __init__(self, name: str, image_url: str, grow_amount: int | None = None):
        self.id = str(uuid.uuid4())
        self.name = name
        self.image_url = image_url
        self.grow_amount = grow_amount
```

Just an ordinary Python class — nothing FastAPI- or Pydantic-specific yet.

> 💡 **Why generate `id` inside `__init__`?** Every `Item` needs a unique
> id — no two items should ever share one. `uuid.uuid4()` generates a
> random, practically-guaranteed-unique string, and generating it here means
> every new `Item` gets its own fresh id automatically — the caller never
> has to think about it.
>
> 💡 **What's `int | None = None`?** `grow_amount` is optional — only
> growable items (like crops) have one. `| None` means "an int, or nothing
> at all," and `= None` means it defaults to nothing if the caller doesn't
> provide it.

### Step 5: A place to keep all the items

Create `app/models/item_list.py`:

```python
from app.models.item import Item


class ItemList:
    def __init__(self, items: list[Item]):
        self.items = items

    def get_all(self) -> list[Item]:
        return self.items

    def create(self, name: str, image_url: str, grow_amount: int | None = None) -> Item:
        item = Item(name=name, image_url=image_url, grow_amount=grow_amount)
        self.items.append(item)
        return item

    def clear(self) -> None:
        self.items = []


item_list = ItemList([])
```

> 💡 **Why a separate class from `Item`?** `Item` describes _one_ item.
> `ItemList` holds _all_ of them, in memory, as a plain Python list — plus
> the methods to add to or read from that list. The line at the very bottom,
> `item_list = ItemList([])`, creates the **one and only** `ItemList` your
> whole app will use — every request reads from and writes to this same
> object.

### Step 6: The router

Create `app/routers/items.py`:

```python
from fastapi import APIRouter

from app.models.item import Item
from app.models.item_list import item_list

router = APIRouter(prefix="/items", tags=["items"])


class CreateItemRequest:
    def __init__(self, name: str, image_url: str, grow_amount: int | None = None):
        self.name = name
        self.image_url = image_url
        self.grow_amount = grow_amount


@router.get("", response_model=list[Item])
def get_items():
    return item_list.get_all()


@router.post("", response_model=Item)
def create_item(body: CreateItemRequest):
    return item_list.create(name=body.name, image_url=body.image_url, grow_amount=body.grow_amount)
```

> 💡 **What's `APIRouter`?** A way to group related routes together instead
> of piling everything into `main.py`. `prefix="/items"` means every route
> in this file automatically starts with `/items` — so `@router.get("")`
> actually becomes `GET /items`.
>
> 💡 **Why a separate `CreateItemRequest` instead of reusing `Item`?**
> `Item` includes `id` — but nobody creating a _new_ item should get to pick
> its id themselves (remember, it's auto-generated). `CreateItemRequest` is
> "what the client is allowed to send us," which is deliberately a smaller
> shape than "what an `Item` actually looks like."

Now wire the router into `main.py`:

```python
from fastapi import FastAPI

from app.routers import items

app = FastAPI()

app.include_router(items.router)


@app.get("/health")
def health():
    return {"healthy": "ok"}
```

### ❌ Try it

```bash
uv run fastapi dev
```

It won't even start. You'll see something like:

```
fastapi.exceptions.FastAPIError: Invalid args for response field! Hint: check
that <class 'app.models.item.Item'> is a valid Pydantic field type.
```

FastAPI needs to know an exact, structured shape for `Item` to turn it into
JSON for a response, and for `CreateItemRequest` to validate incoming JSON
against for a request — a plain Python class doesn't give it that. Let's
fix it.

### Step 7: Fix it

Give both classes a shape FastAPI understands. Update `app/models/item.py`:

```python
import uuid

from pydantic import BaseModel, Field


class Item(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    image_url: str
    grow_amount: int | None = None
```

And in `app/routers/items.py`, swap `CreateItemRequest` to match:

```python
from pydantic import BaseModel


class CreateItemRequest(BaseModel):
    name: str
    image_url: str
    grow_amount: int | None = None
```

> 💡 **What's `BaseModel`?** It's Pydantic's way of describing "the shape of
> a piece of data" — field names, types, and defaults, all declared up
> front. FastAPI leans on that shape to validate incoming JSON and to turn
> outgoing Python objects into JSON automatically.
>
> 💡 **What's `Field(default_factory=...)`?** `default_factory` tells
> Pydantic "don't use one fixed default value, run this function fresh
> every time a new `Item` is made instead" — same reason we generated `id`
> inside `__init__` a moment ago, just Pydantic's way of doing it.
>
> 💡 **The rule going forward:** `BaseModel` is for anything that travels
> over HTTP as a request or a response — that's what just broke without it.
> `ItemList` never needed this fix, and never will: it's an internal object
> holding state and behavior, never itself sent as JSON. Every model from
> here on is a `BaseModel` from the start, for exactly this reason.

### ✅ Try it

```bash
uv run fastapi dev
```

It starts. Refresh `/docs` — you'll see `GET /items` and `POST /items`. Try
`POST /items` with a body like:

```json
{ "name": "Apple", "image_url": "https://example.com/apple.png", "grow_amount": 3 }
```

Then run `GET /items` and confirm your Apple comes back — with an `id` you
never typed in yourself.

---

## Part 2 — Recipes (just the data, for now)

A `Recipe` describes a craft: what ingredients it needs, and what it
produces. We're only modeling the _data_ here — the actual crafting logic
comes later, once `Inventory` exists to check against.

The diagram grows by two tables — `RECIPE` itself, and `RECIPE_INGREDIENT`,
a junction table connecting a `RECIPE` to every `ITEM` it needs:

```mermaid
erDiagram
    ITEM {
        string id PK
        string name
        string image_url
        int grow_amount
    }
    RECIPE {
        string id PK
        string output_item_id FK "-> ITEM.id"
        int output_quantity
    }
    RECIPE_INGREDIENT {
        string item_id FK "-> ITEM.id"
        int quantity_required
    }

    ITEM ||--o{ RECIPE : "produces (output_item_id)"
    RECIPE ||--o{ RECIPE_INGREDIENT : "requires (nested list, no FK)"
    ITEM ||--o{ RECIPE_INGREDIENT : "used in (item_id)"
```

> 💡 That middle relationship — `RECIPE → RECIPE_INGREDIENT` — has no FK
> column, unlike the other two. In the real Python code, a `RecipeIngredient`
> doesn't reference its parent at all; it's just an item sitting inside
> `Recipe.ingredients`, a plain list. A real database can't nest rows like
> that, so it would need its own `recipe_id` FK column — that's a
> Postgres-only detail, not something the actual code has.

### Step 8: The `Recipe` models

Create `app/models/recipe.py`. Same as `Item` — ordinary Python classes,
nothing FastAPI-specific yet:

```python
import uuid


class RecipeIngredient:
    def __init__(self, item_id: str, quantity_required: int):
        self.item_id = item_id
        self.quantity_required = quantity_required


class Recipe:
    def __init__(
        self,
        ingredients: list[RecipeIngredient],
        output_item_id: str,
        output_quantity: int,
    ):
        self.id = str(uuid.uuid4())
        self.ingredients = ingredients
        self.output_item_id = output_item_id
        self.output_quantity = output_quantity
```

`ingredients` is a list of `RecipeIngredient` — each one says "you need this
many of this item." `output_item_id` says what item gets produced, and
`output_quantity` says how many.

> 💡 **Why is `output_item_id` its own field, instead of a `Recipe` just
> _being_ an `Item`?** Imagine two recipes for the same dish — "Tinola
> (Sauteed)" and "Tinola (with Papaya)" — different ingredients, same
> result. If a `Recipe` didn't reference a separate `Item`, each would
> produce its own non-interchangeable item: two separate inventory stacks,
> and neither could satisfy a task or another recipe asking for "Tinola"
> made the other way. `output_item_id` is what lets both recipes converge
> on one shared, stackable item.

### Step 9: `RecipeList`

Create `app/models/recipe_list.py`:

```python
from app.models.recipe import Recipe, RecipeIngredient


class RecipeList:
    def __init__(self, recipes: list[Recipe]):
        self.recipes = recipes

    def get_all(self) -> list[Recipe]:
        return self.recipes

    def create(
        self,
        ingredients: list[RecipeIngredient],
        output_item_id: str,
        output_quantity: int,
    ) -> Recipe:
        recipe = Recipe(
            ingredients=ingredients,
            output_item_id=output_item_id,
            output_quantity=output_quantity,
        )
        self.recipes.append(recipe)
        return recipe

    def clear(self) -> None:
        self.recipes = []


recipe_list = RecipeList([])
```

### Step 10: The router

Create `app/routers/recipes.py`. `CreateRecipeRequest` is a request class —
`BaseModel` from the start, no `__init__` needed, same rule as `Item`'s
`CreateItemRequest`:

```python
from fastapi import APIRouter
from pydantic import BaseModel

from app.models.recipe import Recipe, RecipeIngredient
from app.models.recipe_list import recipe_list

router = APIRouter(prefix="/recipes", tags=["recipes"])


class CreateRecipeRequest(BaseModel):
    ingredients: list[RecipeIngredient]
    output_item_id: str
    output_quantity: int


@router.get("", response_model=list[Recipe])
def get_recipes():
    return recipe_list.get_all()


@router.post("", response_model=Recipe)
def create_recipe(body: CreateRecipeRequest):
    return recipe_list.create(
        ingredients=body.ingredients,
        output_item_id=body.output_item_id,
        output_quantity=body.output_quantity,
    )
```

Add it to `main.py`, same as `items.router`:

```python
from app.routers import items, recipes

app.include_router(items.router)
app.include_router(recipes.router)
```

`Recipe` and `RecipeIngredient` are now wired into `response_model` too —
same situation as `Item`. Update `app/models/recipe.py`: both classes swap
their base from a plain class to `BaseModel`, and their `__init__` gets
replaced with declared fields — Pydantic generates the constructor for you:

```python
import uuid

from pydantic import BaseModel, Field


class RecipeIngredient(BaseModel):
    item_id: str
    quantity_required: int


class Recipe(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ingredients: list[RecipeIngredient]
    output_item_id: str
    output_quantity: int
```

### ✅ Try it

Create a second item (e.g. "Flour"), then `POST /recipes` referencing your
Apple and Flour ids as ingredients, with some other item id as the output.
`GET /recipes` to confirm it saved.

---

## Part 3 — Inventory (and our first error)

`Inventory` tracks _how much of each item you actually have_. It's the
piece that turns "items exist" into "you own some of them."

One more table joins the diagram — `INVENTORY_ENTRY`, one row per item
you're currently holding:

```mermaid
erDiagram
    ITEM {
        string id PK
        string name
        string image_url
        int grow_amount
    }
    RECIPE {
        string id PK
        string output_item_id FK "-> ITEM.id"
        int output_quantity
    }
    RECIPE_INGREDIENT {
        string item_id FK "-> ITEM.id"
        int quantity_required
    }
    INVENTORY_ENTRY {
        string item_id FK "-> ITEM.id"
        int quantity
    }

    ITEM ||--o{ RECIPE : "produces (output_item_id)"
    RECIPE ||--o{ RECIPE_INGREDIENT : "requires (nested list, no FK)"
    ITEM ||--o{ RECIPE_INGREDIENT : "used in (item_id)"
    ITEM ||--o{ INVENTORY_ENTRY : "stocked as (item_id)"
```

### Step 11: The `Inventory` models

Create `app/models/inventory.py`. `InventoryEntry` starts as a plain class
again, same as every model so far:

```python
class InventoryEntry:
    def __init__(self, item_id: str, quantity: int):
        self.item_id = item_id
        self.quantity = quantity


class Inventory:
    def __init__(self, entries: list[InventoryEntry], max_capacity: int):
        self.entries = entries
        self.max_capacity = max_capacity

    def get_total_quantity(self) -> int:
        return sum(e.quantity for e in self.entries)

    def add_quantity(self, item_id: str, amount: int) -> bool:
        if self.get_total_quantity() + amount > self.max_capacity:
            return False

        entry = next((e for e in self.entries if e.item_id == item_id), None)
        if entry:
            entry.quantity += amount
        else:
            self.entries.append(InventoryEntry(item_id=item_id, quantity=amount))
        return True

    def grow(self, item_id: str, amount: int) -> bool:
        return self.add_quantity(item_id, amount)

    def clear(self) -> None:
        self.entries = []


inventory = Inventory([], 50)
```

> 💡 Notice `add_quantity` returns `True`/`False` instead of always
> succeeding — it refuses if adding `amount` would push the total over
> `max_capacity`. Keep that in mind; it matters in the very next step.

### Step 12: The router — happy path first

Create `app/routers/inventory.py`. `GrowRequest` is a request class —
`BaseModel` from the start, no `__init__`:

```python
from fastapi import APIRouter
from pydantic import BaseModel

from app.models.inventory import InventoryEntry, inventory

router = APIRouter(prefix="/inventory", tags=["inventory"])


class GrowRequest(BaseModel):
    amount: int


@router.get("", response_model=list[InventoryEntry])
def get_inventory():
    return inventory.entries


@router.get("/capacity", response_model=int)
def get_capacity():
    return inventory.max_capacity


@router.post("/{item_id}/grow")
def grow(item_id: str, body: GrowRequest):
    inventory.grow(item_id, body.amount)
```

Add it to `main.py` too.

`InventoryEntry` is now wired into `response_model` too — same situation as
before. Update `app/models/inventory.py`: swap its base from a plain class
to `BaseModel`, and its `__init__` for declared fields:

```python
from pydantic import BaseModel


class InventoryEntry(BaseModel):
    item_id: str
    quantity: int
```

`Inventory` itself stays a plain class, same as `ItemList` and `RecipeList`
— it's never sent directly as JSON, just the internal container holding
`InventoryEntry` rows plus the behavior around them.

### ✅ Try it — then break it

Grow one of your items a couple times via `/docs`, confirm `GET /inventory`
shows the quantity climbing. Then try growing it by something huge, like
`amount: 1000`. Nothing blows up — but check `GET /inventory` afterward.
Did the quantity actually go up? It didn't. `inventory.grow(...)` returned
`False` (over capacity), and our route just... ignored that. The client has
no way to know their request silently did nothing.

### Step 13: Fix it

```python
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.models.inventory import InventoryEntry, inventory

router = APIRouter(prefix="/inventory", tags=["inventory"])


class GrowRequest(BaseModel):
    amount: int


@router.get("", response_model=list[InventoryEntry])
def get_inventory():
    return inventory.entries


@router.get("/capacity", response_model=int)
def get_capacity():
    return inventory.max_capacity


@router.post("/{item_id}/grow")
def grow(item_id: str, body: GrowRequest):
    grew = inventory.grow(item_id, body.amount)
    if not grew:
        raise HTTPException(status_code=400, detail="Inventory is full — not enough room to grow more")
```

> 💡 `HTTPException` is FastAPI's way of saying "stop right here, and send
> the client a specific error status + message" instead of quietly
> continuing (or letting Python crash with an ugly, unhelpful 500). Status
> `400` means "the request itself was the problem" — as opposed to `500`,
> which means "the server broke."

### ✅ Try it again

Same over-capacity request as before — now you get back a clear `400` with
a real message, instead of silence.

> ⚠️ **This route must stay above `GET /inventory/{item_id}`** if you ever
> add one — FastAPI matches routes in the order you register them, so a
> `/{item_id}` route declared first would swallow `/capacity` requests too,
> treating `"capacity"` as if it were an item id.

---

## Part 4 — Tasks

A `Task` asks the player to turn in some quantity of an item, for a reward.
Unlike Items and Recipes, players never manually create a Task — they only
ever get auto-generated (you'll wire that up in Part 5). So this Part has
no `POST` route at all — that's not an oversight, it's how the real game
works too.

Last table — the diagram is now complete for the rest of the course:

```mermaid
erDiagram
    ITEM {
        string id PK
        string name
        string image_url
        int grow_amount
    }
    RECIPE {
        string id PK
        string output_item_id FK "-> ITEM.id"
        int output_quantity
    }
    RECIPE_INGREDIENT {
        string item_id FK "-> ITEM.id"
        int quantity_required
    }
    INVENTORY_ENTRY {
        string item_id FK "-> ITEM.id"
        int quantity
    }
    TASK {
        string id PK
        string item_id FK "-> ITEM.id"
        int quantity_required
        boolean completed
    }

    ITEM ||--o{ RECIPE : "produces (output_item_id)"
    RECIPE ||--o{ RECIPE_INGREDIENT : "requires (nested list, no FK)"
    ITEM ||--o{ RECIPE_INGREDIENT : "used in (item_id)"
    ITEM ||--o{ INVENTORY_ENTRY : "stocked as (item_id)"
    ITEM ||--o{ TASK : "requested in (item_id)"
```

### Step 14: The `Task` model

A `Task` needs to check how much of an item you have, and remove some when
turned in — add those two to `app/models/inventory.py`:

```python
def get_quantity(self, item_id: str) -> int:
    entry = next((e for e in self.entries if e.item_id == item_id), None)
    return entry.quantity if entry else 0

def remove_quantity(self, item_id: str, amount: int) -> bool:
    entry = next((e for e in self.entries if e.item_id == item_id), None)
    if not entry or entry.quantity < amount:
        return False

    entry.quantity -= amount
    return True
```

Create `app/models/task.py`. Plain class again — methods work on plain
classes too, it's only the _fields_ that end up needing `BaseModel`:

```python
import uuid

from app.models.inventory import Inventory


class Task:
    def __init__(self, item_id: str, quantity_required: int):
        self.id = str(uuid.uuid4())
        self.item_id = item_id
        self.quantity_required = quantity_required
        self.completed = False

    def can_turn_in(self, inventory: Inventory) -> bool:
        return inventory.get_quantity(self.item_id) >= self.quantity_required

    def turn_in(self, inventory: Inventory) -> None:
        if self.completed:
            raise ValueError("This task has already been turned in.")
        if not self.can_turn_in(inventory):
            raise ValueError(f"Not enough of this item to turn in — need {self.quantity_required}.")

        inventory.remove_quantity(self.item_id, self.quantity_required)
        self.completed = True
```

`turn_in` already raises `ValueError` when something's wrong — same idea as
`Recipe.craft` will use in Part 6. But the _router_ we're about to write
doesn't handle that error yet. We're deliberately leaving the route
optimistic for now — one step at a time — and coming back to fix it in
Part 6, right after we learn the exact same pattern on `craft`.

### Step 15: `TaskBoard`

Create `app/models/task_board.py`:

```python
import random

from app.models.inventory import Inventory
from app.models.item import Item
from app.models.item_list import item_list
from app.models.task import Task

TASK_COUNT = 5
MIN_TASK_QUANTITY = 1
MAX_TASK_QUANTITY = 5


def _pick_random(items: list[Item], count: int) -> list[Item]:
    return random.sample(items, min(count, len(items)))


class TaskBoard:
    def __init__(self, tasks: list[Task]):
        self.tasks = tasks

    def all_completed(self) -> bool:
        return len(self.tasks) > 0 and all(t.completed for t in self.tasks)

    def generate_new_tasks(self) -> None:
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
        if self.all_completed():
            self.generate_new_tasks()

    def turn_in_task(self, task_id: str, inventory: Inventory) -> None:
        task = next((t for t in self.tasks if t.id == task_id), None)
        if task is None:
            raise ValueError("Task not found.")
        task.turn_in(inventory)
        self.check_and_refresh()

    def clear(self) -> None:
        self.tasks = []


task_board = TaskBoard([])
```

> 💡 `turn_in_task` raises a plain `ValueError` if the task doesn't exist —
> we're following the same "optimistic first" rule here too, so this stays
> unhandled by the router for now.

### Step 16: The router

Create `app/routers/tasks.py`:

```python
from fastapi import APIRouter

from app.models.inventory import inventory
from app.models.task import Task
from app.models.task_board import task_board

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[Task])
def get_tasks():
    return task_board.tasks


@router.post("/{task_id}/turn-in")
def turn_in_task(task_id: str):
    task_board.turn_in_task(task_id, inventory)
```

Add it to `main.py`.

`Task` is now wired into `response_model` — same situation as every model
so far. Update `app/models/task.py` — the methods don't change at all, only
the base class and how the fields are declared:

```python
import uuid

from pydantic import BaseModel, Field

from app.models.inventory import Inventory


class Task(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    item_id: str
    quantity_required: int
    completed: bool = False

    def can_turn_in(self, inventory: Inventory) -> bool:
        return inventory.get_quantity(self.item_id) >= self.quantity_required

    def turn_in(self, inventory: Inventory) -> None:
        if self.completed:
            raise ValueError("This task has already been turned in.")
        if not self.can_turn_in(inventory):
            raise ValueError(f"Not enough of this item to turn in — need {self.quantity_required}.")

        inventory.remove_quantity(self.item_id, self.quantity_required)
        self.completed = True
```

### ✅ Try it

`GET /tasks` — it comes back empty. That's expected: nothing has called
`generate_new_tasks()` yet. That's exactly what the next Part fixes.

---

## Part 5 — Seed + clear

Right now, testing means manually `POST`-ing items every single time you
restart your server. Let's fix that — and pick up `clear()`, which every
model already has, along the way.

We're only using made-up placeholder data here — not the real game's items.
That's on purpose: the real content is saved for the very end, so revealing
it later still feels like something new.

### Step 17: The seed function

Create `app/data/seed.py`:

```python
from app.models.inventory import inventory
from app.models.item_list import item_list
from app.models.recipe import RecipeIngredient
from app.models.recipe_list import recipe_list
from app.models.task_board import task_board


def seed_data() -> None:
    apple = item_list.create(name="Apple", image_url="https://example.com/apple.png", grow_amount=3)
    stick = item_list.create(name="Stick", image_url="https://example.com/stick.png", grow_amount=5)
    apple_pie = item_list.create(name="Apple Pie", image_url="https://example.com/apple-pie.png")

    recipe_list.create(
        ingredients=[
            RecipeIngredient(item_id=apple.id, quantity_required=3),
            RecipeIngredient(item_id=stick.id, quantity_required=1),
        ],
        output_item_id=apple_pie.id,
        output_quantity=1,
    )

    inventory.add_quantity(apple.id, 5)
    inventory.add_quantity(stick.id, 2)

    task_board.generate_new_tasks()


def clear_data() -> None:
    item_list.clear()
    recipe_list.clear()
    inventory.clear()
    task_board.clear()
```

> 💡 Notice the order in `seed_data`: **items first, then the recipe (which
> needs the items' ids), then inventory, then tasks (which needs items to
> pick from).** That's not arbitrary — each step genuinely depends on the
> one before it.
>
> 💡 `clear_data` is what finally exercises every `clear()` method we wrote
> back when each model was first built — kept as its own separate function,
> not folded into `seed_data`, matching how the real app keeps them apart
> too. Nothing calls it yet; it's there if you ever want a clean slate.

### Step 18: A temporary route to trigger it

In `main.py`:

```python
from app.data.seed import seed_data

@app.post("/seed")
def seed():
    seed_data()
```

### ✅ Try it

Call `POST /seed` once via `/docs`. Now check `GET /items`, `/recipes`,
`/inventory`, and `/tasks` — all four are populated, for the first time,
with one click.

> ⚠️ Calling `/seed` again just adds a second Apple, a second Stick, and so
> on — `seed_data` doesn't clear first. Harmless for placeholder data, and
> matches the real app: `seed_data` is only ever meant to run once, right
> when the server starts (which Part 7 automates).

---

## Part 6 — Crafting

Now that you have real seeded data to test against, let's build the actual
crafting logic. This needs `Inventory` (built in Part 3) — that's why it
waited until now.

### Step 19: Add crafting methods to `Recipe`

Update `app/models/recipe.py`:

```python
import uuid

from pydantic import BaseModel, Field

from app.models.inventory import Inventory, InventoryEntry


class RecipeIngredient(BaseModel):
    item_id: str
    quantity_required: int


class Recipe(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    ingredients: list[RecipeIngredient]
    output_item_id: str
    output_quantity: int

    def can_craft(self, inventory: Inventory) -> bool:
        return all(
            inventory.get_quantity(i.item_id) >= i.quantity_required for i in self.ingredients
        )

    def has_room_to_craft(self, inventory: Inventory) -> bool:
        ingredient_total = sum(i.quantity_required for i in self.ingredients)
        net_total = inventory.get_total_quantity() - ingredient_total + self.output_quantity
        return net_total <= inventory.max_capacity

    def _apply_craft(self, inventory: Inventory) -> None:
        for i in self.ingredients:
            inventory.remove_quantity(i.item_id, i.quantity_required)
        inventory.add_quantity(self.output_item_id, self.output_quantity)

    def craft(self, inventory: Inventory) -> None:
        if not self.can_craft(inventory):
            raise ValueError("Not enough ingredients to craft this recipe.")
        if not self.has_room_to_craft(inventory):
            raise ValueError("Inventory is full — no room to craft this recipe.")
        self._apply_craft(inventory)

    def max_craftable(self, inventory: Inventory) -> int:
        scratch = Inventory(
            [InventoryEntry(item_id=e.item_id, quantity=e.quantity) for e in inventory.entries],
            inventory.max_capacity,
        )
        count = 0
        while self.can_craft(scratch) and self.has_room_to_craft(scratch):
            self._apply_craft(scratch)
            count += 1
        return count

    def get_craftability(self, inventory: Inventory) -> dict:
        return {
            "has_ingredients": self.can_craft(inventory),
            "max_craftable": self.max_craftable(inventory),
        }
```

> 💡 `max_craftable` simulates crafting repeatedly against a throwaway copy
> of your inventory (`scratch`) — so it can answer "how many times _could_
> I craft this right now" without actually touching your real inventory.

### Step 20: Routes — happy path first

Crafting needs to look up one specific recipe by id — add that to
`app/models/recipe_list.py`:

```python
def get_by_id(self, recipe_id: str) -> Recipe | None:
    return next((r for r in self.recipes if r.id == recipe_id), None)
```

Add to `app/routers/recipes.py`:

```python
def _get_recipe_or_404(recipe_id: str) -> Recipe:
    recipe = recipe_list.get_by_id(recipe_id)
    if recipe is None:
        raise HTTPException(status_code=404, detail="Recipe not found.")
    return recipe


@router.post("/{recipe_id}/craft")
def craft_recipe(recipe_id: str):
    recipe = _get_recipe_or_404(recipe_id)
    recipe.craft(inventory)


@router.get("/{recipe_id}/craftability")
def get_craftability(recipe_id: str):
    recipe = _get_recipe_or_404(recipe_id)
    return recipe.get_craftability(inventory)
```

(You'll need `from fastapi import APIRouter, HTTPException` and
`from app.models.inventory import inventory` added to this file's imports.)

### ✅ Try it — then break it

Using your seeded Apple Pie recipe: grow enough Apples and Sticks, then
`POST /recipes/{id}/craft`. It works, and `GET /inventory` shows the trade.

Now try crafting again immediately, _without_ re-growing ingredients. You'll
get an unhandled `500 Internal Server Error` — `recipe.craft()` raised a
`ValueError`, and nothing caught it.

### Step 21: Fix it — the same idea as Part 3, one level up

```python
@router.post("/{recipe_id}/craft")
def craft_recipe(recipe_id: str):
    recipe = _get_recipe_or_404(recipe_id)
    try:
        recipe.craft(inventory)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
```

> 💡 In Part 3, `grow` told us "did it work?" with a plain `True`/`False` —
> so a simple `if` was enough. `craft()` instead _raises_ a `ValueError`
> when something's wrong. `try`/`except` lets you say "attempt this, and if
> it raises this specific kind of error, handle it" — here, by turning it
> into the same kind of clean `HTTPException` you already know from Part 3.

### Step 22: Apply the same fix to Tasks

Same idea, back in `app/routers/tasks.py` — no new concept, just reuse:

```python
from fastapi import APIRouter, HTTPException

from app.models.inventory import inventory
from app.models.task import Task
from app.models.task_board import task_board

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=list[Task])
def get_tasks():
    return task_board.tasks


@router.post("/{task_id}/turn-in")
def turn_in_task(task_id: str):
    try:
        task_board.turn_in_task(task_id, inventory)
    except ValueError as error:
        raise HTTPException(status_code=400, detail=str(error))
```

### ✅ Try it

Try turning in a task without enough of the item — confirm you get a clean
`400` instead of a `500`.

---

## Part 7 — Automate the seed

You're probably tired of clicking `POST /seed` after every restart by now.
Let's make it automatic.

### Step 23: `lifespan`

In `main.py`:

```python
from contextlib import asynccontextmanager

from fastapi import FastAPI

from app.data.seed import seed_data
from app.routers import inventory, items, recipes, tasks


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed_data()  # Runs once, before the app starts accepting requests
    yield
    # Anything after `yield` would run on shutdown — nothing needed here


app = FastAPI(lifespan=lifespan)

app.include_router(items.router)
app.include_router(recipes.router)
app.include_router(inventory.router)
app.include_router(tasks.router)


@app.get("/health")
def health():
    return {"healthy": "ok"}
```

> 💡 `@asynccontextmanager` marks `lifespan` as code that runs once at
> startup (everything before `yield`) and once at shutdown (everything
> after). We're only using the startup half.

### Step 24: Delete the manual route

Now that data seeds itself automatically, remove the `POST /seed` route
from Part 5 entirely — you don't need two ways to do the same thing.

### ✅ Try it

Restart your server (`ctrl+C`, then `uv run fastapi dev` again). `GET
/items` immediately has data — no manual `/seed` call needed.

---

## Part 8 — Finals

### Step 25: CORS

Right now, everything you've tested has come from `/docs` — which is served
_by your own app_, so it's automatically allowed to talk to itself. In a
moment we're connecting a real frontend — the deployed game you'll see in
The Reveal, running at `https://lightzane.github.io`. That's a **different
origin** from your own server, even though you never wrote or ran a line
of its code — and browsers block cross-origin requests by default unless
the server explicitly allows it. That's the _only_ reason CORS exists.

```python
from fastapi.middleware.cors import CORSMiddleware

app.add_middleware(
    CORSMiddleware,
    allow_origins=["https://lightzane.github.io"],  # the deployed frontend's origin
    allow_methods=["*"],
    allow_headers=["*"],
)
```

### Step 26 (optional): `CamelModel`

Open `/docs` and look closely at a response — every field is
`snake_case` (`image_url`, `output_item_id`). That's normal, idiomatic
Python style. But most JavaScript/TypeScript frontends use `camelCase`
(`imageUrl`, `outputItemId`) instead — including the one we're about to
connect.

You _could_ just rename every field to camelCase in Python — but that
breaks Python's own naming convention, purely to please a different
language on the other end. A nicer fix: keep writing idiomatic Python, and
let Pydantic translate the _outside_ automatically.

While we're touching camelCase: `get_craftability` has been returning a
plain dict this whole time, so `/docs` can't show clients what shape to
expect back. Let's give it a real response shape, `BaseModel` first, same
as any other request/response class. In `app/routers/recipes.py`:

```python
from pydantic import BaseModel


class CraftabilityResponse(BaseModel):
    has_ingredients: bool
    max_craftable: int


@router.get("/{recipe_id}/craftability", response_model=CraftabilityResponse)
def get_craftability(recipe_id: str):
    recipe = _get_recipe_or_404(recipe_id)
    return recipe.get_craftability(inventory)
```

Create `app/models/camel_model.py`:

```python
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(
        alias_generator=to_camel,
        validate_by_name=True,
        validate_by_alias=True,
    )
```

Then swap every model's base class from `BaseModel` to `CamelModel` — `Item`,
`RecipeIngredient`, `Recipe`, `InventoryEntry`, `Task`, `CraftabilityResponse`,
and every `*Request` class in your routers. No field names change — only
what shows up in the JSON.

### ✅ Try it

Refresh `/docs`. Same fields, same data — but now spelled `imageUrl`
instead of `image_url`.

---

## The Reveal

One last swap: replace your placeholder `seed_data()` from Part 5 with the
real one — `app/data/seed.py` in this repo's actual server, which builds
the full game's real items, recipes, and starting inventory.

This is also the only frontend-related thing in this entire course — you
never write, install, or even look at any frontend code. There's an
already-built, already-deployed game waiting for your server, and that's
it:

1. Start your server.
2. Open `https://lightzane.github.io/reactfast-craft-recipe/` — the
   deployed frontend. No source code, no install, nothing to run; just a
   URL.
3. In that web app, click **Settings** in its own navigation (the gear
   icon — a page inside the app itself, not your computer's or browser's
   settings). Enter your server's URL (`http://localhost:8000`) under
   Backend Connection, click **Connect**.

> 💡 Port `8000` already taken, or want a different one? `fastapi dev`
> accepts a `--port` flag:
>
> ```bash
> uv run fastapi dev --port 8001
> ```
>
> Just make sure Settings uses the same port your server actually started
> on (`http://localhost:8001` in this example).

Everything you just built — the items, the crafting, the inventory limits,
the tasks — is now running a real, already-built game. You wrote the whole
backend. Go play with it.
