"""Encrypt and decrypt copyable owner passwords."""

from cryptography.fernet import Fernet, InvalidToken

from certwatch.errors import CertWatchError

PASSWORD_CIPHER_FAILED = "Could not read the stored owner password."
INVALID_SECRET_KEY = "CERTWATCH_SECRET_KEY must be a valid Fernet key."


class PasswordCipherError(CertWatchError):
    """Raised when a stored owner password cannot be decrypted."""

    def __init__(self) -> None:
        super().__init__(PASSWORD_CIPHER_FAILED)


class InvalidSecretKeyError(CertWatchError):
    """Raised when the password encryption key is missing or malformed."""

    def __init__(self) -> None:
        super().__init__(INVALID_SECRET_KEY)


class PasswordCipher:
    def __init__(self, secret_key: str) -> None:
        self._fernet = _fernet_from_key(secret_key)

    def encrypt(self, password: str) -> str:
        return self._fernet.encrypt(password.encode("utf-8")).decode("utf-8")

    def decrypt(self, password_cipher: str) -> str:
        try:
            return self._fernet.decrypt(password_cipher.encode("utf-8")).decode(
                "utf-8"
            )
        except InvalidToken as error:
            raise PasswordCipherError() from error


def _fernet_from_key(secret_key: str) -> Fernet:
    try:
        return Fernet(secret_key.encode("utf-8"))
    except (ValueError, TypeError) as error:
        raise InvalidSecretKeyError() from error
