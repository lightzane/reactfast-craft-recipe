import uuid

from pydantic import Field

from app.models.camel_model import CamelModel


class Item(CamelModel):
    """
    Item represents anything that can exist in the game — either a raw
    crop (like a Tomato) or a crafted good (like Bread).

    Crops have a grow_amount (so they can grow via a "Grow" button click).
    Crafted items do NOT have a grow_amount, since they only come from crafting.
    """

    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    image_url: str
    grow_amount: int | None = None
