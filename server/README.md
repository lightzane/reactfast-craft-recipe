#

```bash
uv init
uv add "fastapi[standard-no-fastapi-cloud-cli]"
```

## Generating requirements.txt

```bash
# dev
uv export --format requirements-txt --output-file requirements.txt

# prod
uv export --format requirements-txt --no-dev --no-emit-project --no-hashes --output-file requirements.txt
```

## Install dependencies from requirements.txt

```bash
uv pip install --no-cache-dir --upgrade -r requirements.txt
```

You check the list via `uv pip list`

## Running locally

```bash
## dev
uv run fastapi dev

## prod
uv run fastapi run
```
