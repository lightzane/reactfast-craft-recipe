from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    """
    Base class for every Pydantic model in this app.

    Fields are written in idiomatic snake_case in Python (e.g. image_url),
    matching PEP 8. But the TypeScript frontend expects camelCase JSON keys
    (e.g. imageUrl). `alias_generator=to_camel` makes every field also
    have a camelCase alias, and `validate_by_name=True` + `validate_by_alias=True`
    let this model accept either name (this pair replaces the older
    `populate_by_name=True`, deprecated in Pydantic 2.11+). Combined with
    FastAPI's default of serializing responses by alias, the translation
    happens automatically at this one boundary — no manual snake_case/
    camelCase conversion code needed anywhere else, on either side of the API.
    """

    model_config = ConfigDict(
        alias_generator=to_camel, validate_by_name=True, validate_by_alias=True
    )
