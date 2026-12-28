"""SQL and labels for the database connection check."""

PING_QUERY = "SELECT current_database() AS database_name, current_user AS database_user"
DATABASE_NAME_COLUMN = "database_name"
DATABASE_USER_COLUMN = "database_user"
