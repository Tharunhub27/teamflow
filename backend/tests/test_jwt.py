from datetime import timedelta

from backend.app.core.security import (
    create_access_token,
    decode_access_token,
)


def test_create_access_token():
    token = create_access_token("1")

    assert isinstance(token, str)
    assert len(token) > 0


def test_decode_valid_token():
    token = create_access_token("123")

    payload = decode_access_token(token)

    assert payload is not None
    assert payload["sub"] == "123"
    assert "exp" in payload
    assert "iat" in payload


def test_invalid_token_rejected():
    assert decode_access_token("invalid.token.value") is None


def test_expired_token_rejected():
    token = create_access_token(
        "123",
        expires_delta=timedelta(seconds=-1),
    )

    assert decode_access_token(token) is None
