"""Checks for owner HTTP routes."""

from http import HTTPStatus

from fastapi.testclient import TestClient

from certwatch.api.api_messages import OWNERS_PATH
from certwatch.domain.account_errors import DuplicateAccountEmailError
from certwatch.domain.auth_errors import ACCESS_DENIED
from certwatch.domain.owner_errors import DuplicateOwnerEmailError
from certwatch.services.auth_messages import SHORT_PASSWORD
from certwatch.services.owner_service import EMPTY_OWNER_NAME
from tests.api_fakes import api_client, login, seed_owner
from tests.auth_fakes import TEST_ADMIN_EMAIL, TEST_OWNER_PASSWORD
from tests.owner_builders import (
    DEFAULT_OWNER_EMAIL,
    DEFAULT_OWNER_ID,
    DEFAULT_OWNER_NAME,
    SECOND_OWNER_EMAIL,
    SECOND_OWNER_NAME,
)

PADDED_OWNER_NAME = f"  {DEFAULT_OWNER_NAME}  "
MIXED_CASE_EMAIL = "Alice@Example.COM"
UPDATED_OWNER_NAME = "Alice Renewals"
UPDATED_OWNER_EMAIL = "alice.renewals@example.com"
UPDATED_OWNER_PASSWORD = "renewed-pass"
SHORT_OWNER_PASSWORD = "short"
OWNER_ITEM_PATH = f"{OWNERS_PATH}/{DEFAULT_OWNER_ID}"


def test_add_owner_returns_the_saved_owner_and_password() -> None:
    client = api_client()

    response = client.post(
        OWNERS_PATH,
        json={
            "name": DEFAULT_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.CREATED
    assert response.json() == {
        "id": DEFAULT_OWNER_ID,
        "name": DEFAULT_OWNER_NAME,
        "email": DEFAULT_OWNER_EMAIL,
        "password": TEST_OWNER_PASSWORD,
    }


def test_add_owner_uses_service_name_and_email_rules() -> None:
    client = api_client()

    response = client.post(
        OWNERS_PATH,
        json={
            "name": PADDED_OWNER_NAME,
            "email": MIXED_CASE_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    assert response.json()["name"] == DEFAULT_OWNER_NAME
    assert response.json()["email"] == DEFAULT_OWNER_EMAIL


def test_add_owner_rejects_an_empty_name() -> None:
    client = api_client()

    response = client.post(
        OWNERS_PATH,
        json={
            "name": "   ",
            "email": DEFAULT_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert response.json()["detail"] == EMPTY_OWNER_NAME


def test_add_owner_leaves_the_list_empty_when_the_password_is_too_short() -> None:
    client = api_client()

    response = client.post(
        OWNERS_PATH,
        json={
            "name": DEFAULT_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
            "password": SHORT_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert response.json()["detail"] == SHORT_PASSWORD
    assert client.get(OWNERS_PATH).json() == []
    retry = client.post(
        OWNERS_PATH,
        json={
            "name": DEFAULT_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )
    assert retry.status_code == HTTPStatus.CREATED
    assert retry.json()["id"] == DEFAULT_OWNER_ID


def test_add_owner_leaves_the_list_empty_when_the_email_belongs_to_an_account() -> None:
    client = api_client()

    response = client.post(
        OWNERS_PATH,
        json={
            "name": DEFAULT_OWNER_NAME,
            "email": TEST_ADMIN_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.CONFLICT
    assert response.json()["detail"] == str(
        DuplicateAccountEmailError(TEST_ADMIN_EMAIL)
    )
    assert client.get(OWNERS_PATH).json() == []


def test_add_owner_rejects_a_duplicate_email() -> None:
    client = api_client()
    client.post(
        OWNERS_PATH,
        json={
            "name": DEFAULT_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    response = client.post(
        OWNERS_PATH,
        json={
            "name": SECOND_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.CONFLICT
    assert response.json()["detail"] == str(
        DuplicateOwnerEmailError(DEFAULT_OWNER_EMAIL)
    )


def test_list_owners_returns_an_empty_list() -> None:
    client = api_client()

    response = client.get(OWNERS_PATH)

    assert response.status_code == HTTPStatus.OK
    assert response.json() == []


def test_list_owners_returns_saved_owners_with_passwords_for_admin() -> None:
    client = api_client()
    client.post(
        OWNERS_PATH,
        json={
            "name": DEFAULT_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )
    client.post(
        OWNERS_PATH,
        json={
            "name": SECOND_OWNER_NAME,
            "email": SECOND_OWNER_EMAIL,
            "password": TEST_OWNER_PASSWORD,
        },
    )

    response = client.get(OWNERS_PATH)

    assert [owner["email"] for owner in response.json()] == [
        DEFAULT_OWNER_EMAIL,
        SECOND_OWNER_EMAIL,
    ]
    assert [owner["password"] for owner in response.json()] == [
        TEST_OWNER_PASSWORD,
        TEST_OWNER_PASSWORD,
    ]


def test_list_owners_hides_passwords_from_an_owner() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    owner_client = TestClient(client.app)
    login(owner_client, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = owner_client.get(OWNERS_PATH)

    assert response.status_code == HTTPStatus.OK
    assert response.json() == [
        {
            "id": DEFAULT_OWNER_ID,
            "name": DEFAULT_OWNER_NAME,
            "email": DEFAULT_OWNER_EMAIL,
        }
    ]


def test_update_owner_changes_name_email_and_password() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)

    response = client.put(
        OWNER_ITEM_PATH,
        json={
            "name": UPDATED_OWNER_NAME,
            "email": UPDATED_OWNER_EMAIL,
            "password": UPDATED_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.OK
    assert response.json() == {
        "id": DEFAULT_OWNER_ID,
        "name": UPDATED_OWNER_NAME,
        "email": UPDATED_OWNER_EMAIL,
        "password": UPDATED_OWNER_PASSWORD,
    }


def test_update_owner_keeps_the_password_when_it_is_blank() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)

    response = client.put(
        OWNER_ITEM_PATH,
        json={"name": UPDATED_OWNER_NAME, "email": DEFAULT_OWNER_EMAIL, "password": ""},
    )

    assert response.json()["password"] == TEST_OWNER_PASSWORD
    owner_client = TestClient(client.app)
    token = login(owner_client, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)
    assert token != ""


def test_update_owner_keeps_the_saved_owner_when_the_password_is_too_short() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)

    response = client.put(
        OWNER_ITEM_PATH,
        json={
            "name": UPDATED_OWNER_NAME,
            "email": UPDATED_OWNER_EMAIL,
            "password": SHORT_OWNER_PASSWORD,
        },
    )

    assert response.status_code == HTTPStatus.BAD_REQUEST
    assert response.json()["detail"] == SHORT_PASSWORD
    owners = client.get(OWNERS_PATH).json()
    assert owners[0]["name"] == DEFAULT_OWNER_NAME
    assert owners[0]["email"] == DEFAULT_OWNER_EMAIL
    owner_client = TestClient(client.app)
    token = login(owner_client, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)
    assert token != ""


def test_owner_cannot_update_an_owner() -> None:
    client = api_client()
    seed_owner(client, DEFAULT_OWNER_NAME, DEFAULT_OWNER_EMAIL)
    owner_client = TestClient(client.app)
    login(owner_client, DEFAULT_OWNER_EMAIL, TEST_OWNER_PASSWORD)

    response = owner_client.put(
        OWNER_ITEM_PATH,
        json={"name": UPDATED_OWNER_NAME, "email": DEFAULT_OWNER_EMAIL, "password": ""},
    )

    assert response.status_code == HTTPStatus.FORBIDDEN
    assert response.json()["detail"] == ACCESS_DENIED
