<!-- ## shadcn/ui

```bash
pnpm dlx shadcn@latest init --preset b1Yobvefi --base radix --template vite --pointer
``` -->

# Craftory

A small crafting sandbox: grow raw materials, combine them into recipes, and complete tasks to
earn rewards. It's also a teaching project under the hood, built to show how a [React] frontend
and a [FastAPI] backend can work together — the same inventory, the same recipes, running either
fully in the browser or talking to a real server.

## Tech Stack

- **Frontend:** [React] 19, TypeScript, Vite, Tailwind CSS v4, [shadcn/ui]
- **Backend (optional):** [FastAPI], Python 3.14, [uv]

## Data Model

<!-- Crow's foot notation cheat sheet (https://mermaid.js.org/syntax/entityRelationshipDiagram.html):
     ||  = exactly one
     o{  = zero or many
     |{  = one or many
     o|  = zero or one

     The symbol touching an entity describes HOW MANY of that entity relate to one
     row on the other side. Example: ITEM ||--o{ INVENTORY_ENTRY
       -> one ITEM has zero or many INVENTORY_ENTRY rows.

     The quoted text after each relationship (e.g. "held as") is NOT a Mermaid
     keyword — it's a free-text label, same as any ER diagram's relationship
     name is just a verb phrase the author picks. What each one means here:
       "held as"       - an ITEM's stored quantity is tracked as INVENTORY_ENTRY rows
       "used in"       - an ITEM can appear as an ingredient in many RECIPE_INGREDIENT rows
       "required by"   - an ITEM can be the target of many TASK rows
       "requires"      - a RECIPE's ingredient list is its RECIPE_INGREDIENT rows
       "produces"      - many RECIPEs can share the same output ITEM -->

```mermaid
erDiagram
    ITEM ||--o{ INVENTORY_ENTRY : "held as"
    ITEM ||--o{ RECIPE_INGREDIENT : "used in"
    ITEM ||--o{ TASK : "required by"
    RECIPE ||--o{ RECIPE_INGREDIENT : "requires"
    RECIPE }o--|| ITEM : "produces"

    ITEM {
        string id PK
        string name
        string image_url
        int grow_amount "optional, raw materials only"
    }

    RECIPE {
        string id PK
        string output_item_id FK
        int output_quantity
    }

    RECIPE_INGREDIENT {
        string item_id FK
        int quantity_required
    }

    INVENTORY_ENTRY {
        string item_id FK
        int quantity
    }

    TASK {
        string id PK
        string item_id FK
        int quantity_required
        boolean completed
    }
```

`RECIPE` points at `ITEM` via `output_item_id` instead of `Recipe` simply
_being_ an `Item` — that's deliberate, not redundant. It's what lets two
different recipes (different ingredients, different craft) converge on the
same stackable item in inventory. Without it, each recipe's output would be
its own non-interchangeable item, which breaks inventory stacking and any
other recipe/task that references "that item" regardless of which recipe
produced it.

## Getting Started

### Frontend

```bash
pnpm install
pnpm dev
```

By default, everything runs in the browser — no backend required.

### Backend (optional)

Connecting to a running server switches the app from in-browser storage to a real API. See
[server/README.md](server/README.md) for setup, or just:

```bash
cd server
uv run fastapi dev
```

Then point the app at it from Settings of your frontend localhost.

## Docker

Runs the frontend and backend together in containers, with nginx reverse-proxying API calls to
the backend — no CORS setup needed.

```bash
docker compose up --build
```

> `--build` forces a fresh build every time

Visit http://localhost/, then in Settings enter a backend URL to connect:

- `/api` — routes through nginx's reverse proxy to the backend container. Same-origin, no CORS
  setup needed. See `nginx.conf` and `compose.yaml` for how it's wired up.
- A full URL (e.g. `http://localhost:80/api`) — connects directly to whatever server that URL
  points to instead, bypassing the reverse proxy entirely. That server needs its own CORS
  configuration for this to work, same as running the backend outside Docker.

[React]: https://react.dev
[FastAPI]: https://fastapi.tiangolo.com
[shadcn/ui]: https://ui.shadcn.com
[uv]: https://docs.astral.sh/uv/
