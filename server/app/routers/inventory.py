from fastapi import APIRouter, HTTPException

from app.models.camel_model import CamelModel
from app.models.inventory import InventoryEntry, inventory

router = APIRouter(prefix="/inventory", tags=["inventory"])


class GrowRequest(CamelModel):
    amount: int


@router.get("", response_model=list[InventoryEntry])
def get_inventory():
    return inventory.entries


# NOTE: this must come before /{item_id} — otherwise FastAPI would match
# "capacity" as an item_id and this route would never be reached.
@router.get("/capacity", response_model=int)
def get_capacity():
    return inventory.max_capacity


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.get("/{item_id}", response_model=InventoryEntry | None)
# def get_inventory_entry(item_id: str):
#     return next((e for e in inventory.entries if e.item_id == item_id), None)


@router.post("/{item_id}/grow")
def grow(item_id: str, body: GrowRequest):
    grew = inventory.grow(item_id, body.amount)
    if not grew:
        raise HTTPException(
            status_code=400, detail="Inventory is full — not enough room to grow more"
        )
