from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.data.seed import seed_data
from app.routers import inventory, items, recipes, tasks


@asynccontextmanager
async def lifespan(app: FastAPI):
    seed_data()  # Runs before the app starts
    yield  # The application starts here
    # Code after yield runs when the app shuts down


app = FastAPI(lifespan=lifespan)

origins = [
    "https://lightzane.github.io",  # _
    "http://localhost:5678",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(items.router)
app.include_router(recipes.router)
app.include_router(inventory.router)
app.include_router(tasks.router)


@app.get("/health")
def health():
    return {"healthy": "ok"}
