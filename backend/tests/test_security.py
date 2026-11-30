from backend.app.core.security import hash_password, verify_password


def test_password_is_hashed():
    password = "TestPassword123"
    hashed = hash_password(password)

    assert hashed != password
    assert hashed.startswith("$argon2id$")


def test_correct_password_verification():
    password = "TestPassword123"
    hashed = hash_password(password)

    assert verify_password(password, hashed) is True


def test_wrong_password_rejected():
    hashed = hash_password("TestPassword123")

    assert verify_password("WrongPassword123", hashed) is False


def test_password_hashing_uses_unique_salts():
    password = "TestPassword123"

    hash_one = hash_password(password)
    hash_two = hash_password(password)

    assert hash_one != hash_two
    assert verify_password(password, hash_one)
    assert verify_password(password, hash_two)
