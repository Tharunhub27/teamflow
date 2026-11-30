from backend.app.models.project import Project


def register_and_login(client, email):
    registration = client.post(
        "/auth/register",
        json={
            "email": email,
            "full_name": "Team Test User",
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


def test_team_crud(client):
    headers = register_and_login(client, "owner@example.com")

    created = client.post(
        "/teams",
        json={"name": "Engineering", "description": "Engineering team"},
        headers=headers,
    )

    assert created.status_code == 201
    team = created.json()
    team_id = team["id"]
    assert team["name"] == "Engineering"

    listed = client.get("/teams", headers=headers)
    assert listed.status_code == 200
    assert len(listed.json()) == 1
    assert listed.json()[0]["id"] == team_id

    retrieved = client.get(f"/teams/{team_id}", headers=headers)
    assert retrieved.status_code == 200
    assert retrieved.json()["name"] == "Engineering"

    updated = client.patch(
        f"/teams/{team_id}",
        json={"name": "Platform"},
        headers=headers,
    )
    assert updated.status_code == 200
    assert updated.json()["name"] == "Platform"
    assert updated.json()["description"] == "Engineering team"

    deleted = client.delete(f"/teams/{team_id}", headers=headers)
    assert deleted.status_code == 204

    missing = client.get(f"/teams/{team_id}", headers=headers)
    assert missing.status_code == 404


def test_team_endpoints_require_authentication(client):
    response = client.get("/teams")
    assert response.status_code == 401


def test_user_cannot_access_another_users_team(client):
    owner_headers = register_and_login(client, "owner@example.com")
    other_headers = register_and_login(client, "other@example.com")

    created = client.post(
        "/teams",
        json={"name": "Private Team"},
        headers=owner_headers,
    )
    team_id = created.json()["id"]

    assert client.get(
        f"/teams/{team_id}",
        headers=other_headers,
    ).status_code == 404

    assert client.patch(
        f"/teams/{team_id}",
        json={"name": "Unauthorized Change"},
        headers=other_headers,
    ).status_code == 404

    assert client.delete(
        f"/teams/{team_id}",
        headers=other_headers,
    ).status_code == 404

    other_teams = client.get("/teams", headers=other_headers)
    assert other_teams.status_code == 200
    assert other_teams.json() == []


def test_team_update_rejects_empty_body(client):
    headers = register_and_login(client, "owner@example.com")

    created = client.post(
        "/teams",
        json={"name": "Engineering"},
        headers=headers,
    )
    team_id = created.json()["id"]

    response = client.patch(
        f"/teams/{team_id}",
        json={},
        headers=headers,
    )

    assert response.status_code == 400


def test_team_name_validation(client):
    headers = register_and_login(client, "owner@example.com")

    response = client.post(
        "/teams",
        json={"name": "A"},
        headers=headers,
    )

    assert response.status_code == 422


def test_team_cannot_be_deleted_while_it_has_projects(client, db_session):
    headers = register_and_login(client, "owner@example.com")

    created = client.post(
        "/teams",
        json={"name": "Engineering"},
        headers=headers,
    )
    team_id = created.json()["id"]

    db_session.add(
        Project(
            name="TeamFlow Backend",
            description="Test project",
            team_id=team_id,
        )
    )
    db_session.commit()

    response = client.delete(f"/teams/{team_id}", headers=headers)

    assert response.status_code == 409

    still_exists = client.get(f"/teams/{team_id}", headers=headers)
    assert still_exists.status_code == 200
