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
