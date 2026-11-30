from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from backend.app.core.database import get_db
from backend.app.core.dependencies import get_current_user
from backend.app.models.project import Project
from backend.app.models.team import Team
from backend.app.models.user import User
from backend.app.schemas.team import TeamCreate, TeamResponse, TeamUpdate

router = APIRouter(prefix="/teams", tags=["Teams"])


def get_owned_team(team_id: int, user_id: int, db: Session) -> Team:
    team = db.scalar(
        select(Team).where(
            Team.id == team_id,
            Team.owner_id == user_id,
        )
    )

    if team is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Team not found",
        )

    return team


@router.post(
    "",
    response_model=TeamResponse,
    status_code=status.HTTP_201_CREATED,
)
def create_team(
    team_data: TeamCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    team = Team(
        name=team_data.name,
        description=team_data.description,
        owner_id=current_user.id,
    )

    db.add(team)
    db.commit()
    db.refresh(team)

    return team


@router.get("", response_model=list[TeamResponse])
def list_teams(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.scalars(
        select(Team)
        .where(Team.owner_id == current_user.id)
        .order_by(Team.created_at.desc())
    ).all()


@router.get("/{team_id}", response_model=TeamResponse)
def read_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return get_owned_team(team_id, current_user.id, db)


@router.patch("/{team_id}", response_model=TeamResponse)
def update_team(
    team_id: int,
    team_data: TeamUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    team = get_owned_team(team_id, current_user.id, db)
    changes = team_data.model_dump(exclude_unset=True)

    if not changes:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="At least one field must be provided",
        )

    if "name" in changes and changes["name"] is None:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Team name cannot be null",
        )

    for field, value in changes.items():
        setattr(team, field, value)

    db.commit()
    db.refresh(team)

    return team


@router.delete("/{team_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_team(
    team_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    team = get_owned_team(team_id, current_user.id, db)

    existing_project = db.scalar(
        select(Project.id)
        .where(Project.team_id == team.id)
        .limit(1)
    )

    if existing_project is not None:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Cannot delete a team that still contains projects",
        )

    db.delete(team)

    try:
        db.commit()
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Team cannot be deleted because it is still in use",
        )
