#

Reference: https://docs.astral.sh/uv/

## macOS

```bash
brew install uv

uv python list
uv python install 3.14
python3.14 --version
```

```bash
uv init --no-package
uv add "fastapi[standard-no-fastapi-cloud-cli]"
```

## Generating requirements.txt

```bash
# dev
uv export --format requirements-txt --no-hashes --output-file requirements.txt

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
