import pytest
from pydantic import ValidationError

from backend.app.schemas.user import UserCreate
from backend.app.schemas.team import TeamCreate
from backend.app.schemas.project import ProjectCreate
from backend.app.schemas.task import TaskCreate, TaskUpdate


def test_user_creation():
    user = UserCreate(
        email="test@example.com",
        full_name="Test User",
        password="password123",
    )
    assert user.email == "test@example.com"


def test_user_rejects_invalid_email():
    with pytest.raises(ValidationError):
        UserCreate(
            email="invalid-email",
            full_name="Test User",
            password="password123",
        )


def test_team_creation():
    team = TeamCreate(name="Backend Team")
    assert team.name == "Backend Team"


def test_project_creation():
    project = ProjectCreate(name="TeamFlow", team_id=1)
    assert project.team_id == 1


def test_task_creation():
    task = TaskCreate(title="Build API", project_id=1)
    assert task.title == "Build API"


def test_task_rejects_invalid_status():
    with pytest.raises(ValidationError):
        TaskUpdate(status="invalid_status")


def test_task_partial_update():
    task = TaskUpdate(status="completed")
    assert task.model_dump(exclude_unset=True) == {
        "status": "completed"
    }
