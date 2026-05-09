# utils/messages.py

from utils.db import get_db


def save_message(username: str, sender: str, message: str):
    """
    Save a message (user or bot) for a specific user.
    """

    conn = get_db()
    c = conn.cursor()

    # fetch user_id
    c.execute("SELECT id FROM users WHERE username = ?", (username,))
    row = c.fetchone()

    if not row:
        return False

    user_id = row["id"]

    c.execute(
        "INSERT INTO messages (user_id, sender, message) VALUES (?, ?, ?)",
        (user_id, sender, message)
    )
    conn.commit()
    conn.close()
    return True


def get_messages(username: str):
    """
    Return all messages from chat history for user.
    """

    conn = get_db()
    c = conn.cursor()

    c.execute("SELECT id FROM users WHERE username = ?", (username,))
    row = c.fetchone()
    if not row:
        return []

    user_id = row["id"]

    c.execute(
        "SELECT sender, message, timestamp FROM messages WHERE user_id = ? ORDER BY id ASC",
        (user_id,)
    )

    messages = [dict(row) for row in c.fetchall()]
    conn.close()
    return messages
