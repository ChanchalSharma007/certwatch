"""Errors raised while reading the mock Key Vault file."""

from certwatch.errors import CertWatchError


class SampleVaultError(CertWatchError):
    """Raised when the sample Key Vault file is missing or malformed."""
