from sqlalchemy import select

from backend.app.models.user import User


def register_and_login(client, email):
    registration = client.post(
        "/auth/register",
        json={
            "email": email,
            "full_name": "Task Test User",
            "password": "testpassword123",
        },
    )
    assert registration.status_code == 201

    login = client.post(
        "/auth/login",
        data={
            "username": email,
            "password": "testpassword123",
        },
    )
    assert login.status_code == 200

    return {
        "Authorization": f"Bearer {login.json()['access_token']}"
    }


def create_project(client, headers):
    team = client.post(
        "/teams",
        json={"name": "Task Test Team"},
        headers=headers,
    )
    assert team.status_code == 201

    project = client.post(
        "/projects",
        json={
            "name": "Task Test Project",
            "team_id": team.json()["id"],
        },
        headers=headers,
    )
    assert project.status_code == 201

    return project.json()["id"]


def create_task(client, headers, project_id, title="Build API"):
    response = client.post(
        "/tasks",
        json={
            "title": title,
            "project_id": project_id,
        },
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()


def test_task_crud(client):
    headers = register_and_login(client, "task-owner@example.com")
    project_id = create_project(client, headers)

    created = client.post(
        "/tasks",
        json={
            "title": "Build Authentication",
            "description": "Implement login",
            "project_id": project_id,
        },
        headers=headers,
    )

    assert created.status_code == 201
    task = created.json()
    task_id = task["id"]
    assert task["title"] == "Build Authentication"
    assert task["status"] == "todo"
    assert task["project_id"] == project_id

    listed = client.get("/tasks", headers=headers)
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["id"] == task_id

    retrieved = client.get(f"/tasks/{task_id}", headers=headers)
    assert retrieved.status_code == 200
    assert retrieved.json()["title"] == "Build Authentication"

    updated = client.patch(
        f"/tasks/{task_id}",
        json={
            "title": "Complete Authentication",
            "description": "Login and JWT implementation",
            "status": "in_progress",
        },
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["title"] == "Complete Authentication"
    assert updated.json()["status"] == "in_progress"

    deleted = client.delete(f"/tasks/{task_id}", headers=headers)
    assert deleted.status_code == 204

    missing = client.get(f"/tasks/{task_id}", headers=headers)
    assert missing.status_code == 404


def test_task_endpoints_require_authentication(client):
    assert client.get("/tasks").status_code == 401


def test_user_cannot_access_another_users_task(client):
    owner_headers = register_and_login(client, "task-private-owner@example.com")
    other_headers = register_and_login(client, "task-private-other@example.com")

    project_id = create_project(client, owner_headers)
    task = create_task(client, owner_headers, project_id)
    task_id = task["id"]

    assert client.get(
        f"/tasks/{task_id}",
        headers=other_headers,
    ).status_code == 404

    assert client.patch(
        f"/tasks/{task_id}",
        json={"title": "Unauthorized"},
        headers=other_headers,
    ).status_code == 404

    assert client.delete(
        f"/tasks/{task_id}",
        headers=other_headers,
    ).status_code == 404

    other_tasks = client.get("/tasks", headers=other_headers)
    assert other_tasks.status_code == 200
    assert other_tasks.json() == []


def test_task_creation_requires_owned_project(client):
    owner_headers = register_and_login(client, "task-project-owner@example.com")
    other_headers = register_and_login(client, "task-creator@example.com")

    project_id = create_project(client, owner_headers)

    response = client.post(
        "/tasks",
        json={
            "title": "Unauthorized Task",
            "project_id": project_id,
        },
        headers=other_headers,
    )

    assert response.status_code == 404


def test_task_update_rejects_empty_body(client):
    headers = register_and_login(client, "task-empty@example.com")
    project_id = create_project(client, headers)
    task = create_task(client, headers, project_id)

    response = client.patch(
        f"/tasks/{task['id']}",
        json={},
        headers=headers,
    )

    assert response.status_code == 400


def test_task_update_rejects_null_title_and_status(client):
    headers = register_and_login(client, "task-null@example.com")
    project_id = create_project(client, headers)
    task = create_task(client, headers, project_id)

    null_title = client.patch(
        f"/tasks/{task['id']}",
        json={"title": None},
        headers=headers,
    )
    assert null_title.status_code == 422

    null_status = client.patch(
        f"/tasks/{task['id']}",
        json={"status": None},
        headers=headers,
    )
    assert null_status.status_code == 422


def test_task_rejects_invalid_status(client):
    headers = register_and_login(client, "task-status@example.com")
    project_id = create_project(client, headers)
    task = create_task(client, headers, project_id)

    response = client.patch(
        f"/tasks/{task['id']}",
        json={"status": "invalid_status"},
        headers=headers,
    )

    assert response.status_code == 422


def test_task_assignee_validation_and_unassignment(client, db_session):
    owner_headers = register_and_login(client, "task-assignment-owner@example.com")
    register_and_login(client, "task-assignee@example.com")

    assignee = db_session.scalar(
        select(User).where(User.email == "task-assignee@example.com")
    )
    assert assignee is not None

    project_id = create_project(client, owner_headers)

    created = client.post(
        "/tasks",
        json={
            "title": "Assigned Task",
            "project_id": project_id,
            "assigned_to": assignee.id,
        },
        headers=owner_headers,
    )
    assert created.status_code == 201
    assert created.json()["assigned_to"] == assignee.id

    task_id = created.json()["id"]

    unassigned = client.patch(
        f"/tasks/{task_id}",
        json={"assigned_to": None},
        headers=owner_headers,
    )
    assert unassigned.status_code == 200
    assert unassigned.json()["assigned_to"] is None

    invalid_create = client.post(
        "/tasks",
        json={
            "title": "Invalid Assignee",
            "project_id": project_id,
            "assigned_to": 999999,
        },
        headers=owner_headers,
    )
    assert invalid_create.status_code == 404

    invalid_update = client.patch(
        f"/tasks/{task_id}",
        json={"assigned_to": 999999},
        headers=owner_headers,
    )
    assert invalid_update.status_code == 404
