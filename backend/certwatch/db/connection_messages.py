"""Messages and URI encoding for the database connection."""

URI_SAFE_CHARACTERS = ""
PING_NO_ROW_MESSAGE = "Connected, but the ping query returned no row."
CONNECTION_FAILED_MESSAGE = (
    "Could not connect to PostgreSQL database "
    "'{db_name}' on {db_host}:{db_port}. "
    "Check that the database exists and .env credentials are correct."
)
