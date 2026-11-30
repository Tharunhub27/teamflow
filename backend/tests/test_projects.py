from backend.app.models.task import Task


def register_and_login(client, email):
    registration = client.post(
        "/auth/register",
        json={
            "email": email,
            "full_name": "Project Test User",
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


def create_team(client, headers, name="Engineering"):
    response = client.post(
        "/teams",
        json={"name": name},
        headers=headers,
    )
    assert response.status_code == 201
    return response.json()["id"]


def test_project_crud(client):
    headers = register_and_login(client, "project-owner@example.com")
    team_id = create_team(client, headers)

    created = client.post(
        "/projects",
        json={
            "name": "TeamFlow Backend",
            "description": "Backend development",
            "team_id": team_id,
        },
        headers=headers,
    )

    assert created.status_code == 201
    project = created.json()
    project_id = project["id"]
    assert project["name"] == "TeamFlow Backend"
    assert project["team_id"] == team_id

    listed = client.get("/projects", headers=headers)
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["id"] == project_id

    retrieved = client.get(f"/projects/{project_id}", headers=headers)
    assert retrieved.status_code == 200
    assert retrieved.json()["name"] == "TeamFlow Backend"

    updated = client.patch(
        f"/projects/{project_id}",
        json={
            "name": "TeamFlow API",
            "description": "Updated backend project",
        },
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "TeamFlow API"
    assert updated.json()["description"] == "Updated backend project"
    assert updated.json()["team_id"] == team_id

    deleted = client.delete(f"/projects/{project_id}", headers=headers)
    assert deleted.status_code == 204

    missing = client.get(f"/projects/{project_id}", headers=headers)
    assert missing.status_code == 404


def test_project_endpoints_require_authentication(client):
    assert client.get("/projects").status_code == 401


def test_user_cannot_access_another_users_project(client):
    owner_headers = register_and_login(client, "project-owner@example.com")
    other_headers = register_and_login(client, "project-other@example.com")

    team_id = create_team(client, owner_headers, "Private Team")

    created = client.post(
        "/projects",
        json={"name": "Private Project", "team_id": team_id},
        headers=owner_headers,
    )
    assert created.status_code == 201
    project_id = created.json()["id"]

    assert client.get(
        f"/projects/{project_id}",
        headers=other_headers,
    ).status_code == 404

    assert client.patch(
        f"/projects/{project_id}",
        json={"name": "Unauthorized Change"},
        headers=other_headers,
    ).status_code == 404

    assert client.delete(
        f"/projects/{project_id}",
        headers=other_headers,
    ).status_code == 404

    other_projects = client.get("/projects", headers=other_headers)
    assert other_projects.status_code == 200
    assert other_projects.json() == []


def test_project_creation_requires_owned_team(client):
    owner_headers = register_and_login(client, "team-owner@example.com")
    other_headers = register_and_login(client, "project-creator@example.com")

    team_id = create_team(client, owner_headers, "Other User Team")

    response = client.post(
        "/projects",
        json={"name": "Unauthorized Project", "team_id": team_id},
        headers=other_headers,
    )

    assert response.status_code == 404


def test_project_update_rejects_empty_body(client):
    headers = register_and_login(client, "project-empty@example.com")
    team_id = create_team(client, headers)

    created = client.post(
        "/projects",
        json={"name": "Engineering Project", "team_id": team_id},
        headers=headers,
    )
    project_id = created.json()["id"]

    response = client.patch(
        f"/projects/{project_id}",
        json={},
        headers=headers,
    )

    assert response.status_code == 400


def test_project_name_validation(client):
    headers = register_and_login(client, "project-validation@example.com")
    team_id = create_team(client, headers)

    response = client.post(
        "/projects",
        json={"name": "A", "team_id": team_id},
        headers=headers,
    )

    assert response.status_code == 422


def test_project_cannot_be_deleted_while_it_has_tasks(client, db_session):
    headers = register_and_login(client, "project-task@example.com")
    team_id = create_team(client, headers)

    created = client.post(
        "/projects",
        json={"name": "Task Container", "team_id": team_id},
        headers=headers,
    )
    assert created.status_code == 201
    project_id = created.json()["id"]

    db_session.add(
        Task(
            title="Existing task",
            description="Protect project from deletion",
            project_id=project_id,
        )
    )
    db_session.commit()

    response = client.delete(
        f"/projects/{project_id}",
        headers=headers,
    )

    assert response.status_code == 409

    still_exists = client.get(
        f"/projects/{project_id}",
        headers=headers,
    )
    assert still_exists.status_code == 200
