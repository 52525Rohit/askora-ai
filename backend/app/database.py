
import sqlite3

DB_NAME = "chat_history.db"


def get_connection():
    return sqlite3.connect(DB_NAME)


# Create database table
def create_table():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            session_id TEXT NOT NULL,
            role TEXT NOT NULL,
            message TEXT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    connection.commit()
    connection.close()


# Save a message
def save_message(session_id, role, message):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO messages (session_id, role, message)
        VALUES (?, ?, ?)
    """, (session_id, role, message))

    connection.commit()
    connection.close()


# Get messages of a particular session
def get_messages(session_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT role, message
        FROM messages
        WHERE session_id = ?
        ORDER BY id ASC
    """, (session_id,))

    rows = cursor.fetchall()
    connection.close()

    return [
        {
            "role": role,
            "parts": [{"text": message}]
        }
        for role, message in rows
    ]


# Delete messages of a particular session
def delete_messages(session_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        DELETE FROM messages
        WHERE session_id = ?
    """, (session_id,))

    deleted_count = cursor.rowcount

    connection.commit()
    connection.close()

    return deleted_count


# Get all chat sessions

def get_all_sessions():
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
                AND first_message.role = 'user'
                ORDER BY id ASC
                LIMIT 1
            )
        FROM messages
        GROUP BY session_id
        ORDER BY MIN(id) DESC
    """)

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


def get_session_messages(session_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT role, message
        FROM messages
        WHERE session_id = ?
        ORDER BY id ASC
    """, (session_id,))

    rows = cursor.fetchall()
    connection.close()

    return [
        {
            "role": role,
            "message": message
        }
        for role, message in rows
    ]