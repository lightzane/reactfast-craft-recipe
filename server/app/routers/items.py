from fastapi import APIRouter

# UNUSED — only needed by the commented-out routes below. Commented out,
# not deleted, so it's easy to bring back with them.
# from fastapi import HTTPException
from app.models.camel_model import CamelModel
from app.models.item import Item
from app.models.item_list import item_list

router = APIRouter(prefix="/items", tags=["items"])


class CreateItemRequest(CamelModel):
    name: str
    image_url: str
    grow_amount: int | None = None


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# class UpdateItemRequest(CamelModel):
#     name: str | None = None
#     image_url: str | None = None
#     grow_amount: int | None = None


@router.get("", response_model=list[Item])
def get_items():
    return item_list.get_all()


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.get("/{item_id}", response_model=Item)
# def get_item(item_id: str):
#     item = item_list.get_by_id(item_id)
#     if item is None:
#         raise HTTPException(status_code=404, detail="Item not found.")
#     return item


@router.post("", response_model=Item)
def create_item(body: CreateItemRequest):
    return item_list.create(
        name=body.name, image_url=body.image_url, grow_amount=body.grow_amount
    )


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.put("/{item_id}", response_model=Item)
# def update_item(item_id: str, body: UpdateItemRequest):
#     changes = body.model_dump(exclude_unset=True)
#     item = item_list.update(item_id, changes)
#     if item is None:
#         raise HTTPException(status_code=404, detail="Item not found.")
#     return item


# UNUSED — no caller anywhere in the app today. Commented out, not
# deleted, so it's easy to bring back later.
# @router.delete("/{item_id}")
# def delete_item(item_id: str):
#     deleted = item_list.delete(item_id)
#     if not deleted:
#         raise HTTPException(status_code=404, detail="Item not found.")
