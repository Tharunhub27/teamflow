from datetime import datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class TaskCreate(BaseModel):
    title: str = Field(min_length=2, max_length=200)
    description: str | None = None
    project_id: int = Field(gt=0)
    assigned_to: int | None = Field(default=None, gt=0)


class TaskUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=2, max_length=200)
    description: str | None = None
    status: Literal["todo", "in_progress", "completed"] | None = None
    assigned_to: int | None = Field(default=None, gt=0)


class TaskResponse(BaseModel):
    id: int
    title: str
    description: str | None
    status: str
    project_id: int
    assigned_to: int | None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
