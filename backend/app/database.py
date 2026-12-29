
import sqlite3

DB_NAME = "chat_history.db"


def get_connection():
    return sqlite3.connect(DB_NAME)


def create_table():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id TEXT NOT NULL DEFAULT '',
            session_id TEXT NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Databases made before user_id existed: old rows get '' and no user sees them.
    columns = [row[1] for row in cursor.execute("PRAGMA table_info(messages)")]
    if "user_id" not in columns:
        cursor.execute(
            "ALTER TABLE messages ADD COLUMN user_id TEXT NOT NULL DEFAULT ''"
        )

    connection.commit()
    connection.close()


def save_message(user_id, session_id, role, message):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO messages (user_id, session_id, role, message)
        VALUES (?, ?, ?, ?)
    """, (user_id, session_id, role, message))

    connection.commit()
    connection.close()


def get_messages(user_id, session_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT role, message
        FROM messages
        WHERE user_id = ? AND session_id = ?
        ORDER BY id ASC
    """, (user_id, session_id))

    rows = cursor.fetchall()
    connection.close()

    return [
        {
            "role": role,
            "parts": [{"text": message}]
        }
        for role, message in rows
    ]


def delete_messages(user_id, session_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        DELETE FROM messages
        WHERE user_id = ? AND session_id = ?
    """, (user_id, session_id))

    deleted_count = cursor.rowcount

    connection.commit()
    connection.close()

    return deleted_count


def get_all_sessions(user_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT
            session_id,
            MIN(created_at),
            COUNT(*),
            (
                SELECT message
                FROM messages AS first_message
                WHERE first_message.session_id = messages.session_id
                AND first_message.user_id = messages.user_id
                AND first_message.role = 'user'
                ORDER BY id ASC
                LIMIT 1
            )
        FROM messages
        WHERE user_id = ?
        GROUP BY session_id
        ORDER BY MIN(id) DESC
    """, (user_id,))

    rows = cursor.fetchall()
    connection.close()

    sessions = []

    for row in rows:
        title = row[3] or "New Chat"

        if len(title) > 35:
            title = title[:35] + "..."

        sessions.append({
            "session_id": row[0],
            "created_at": row[1],
            "message_count": row[2],
            "title": title
        })

    return sessions


def get_session_messages(user_id, session_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT role, message
        FROM messages
        WHERE user_id = ? AND session_id = ?
        ORDER BY id ASC
    """, (user_id, session_id))

    rows = cursor.fetchall()
    connection.close()

    return [
        {
            "role": role,
            "message": message
        }
        for role, message in rows
    ]