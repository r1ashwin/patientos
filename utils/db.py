import sqlite3

DB_PATH = "patientos.db"

def get_db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def init_db():
    conn = get_db()
    c = conn.cursor()

    c.execute("""
        CREATE TABLE IF NOT EXISTS users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE,
            name TEXT,
            age INTEGER,
            gender TEXT
        );
    """)

    c.execute("""
        CREATE TABLE IF NOT EXISTS messages (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            user_id INTEGER,
            sender TEXT,
            message TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
        );
    """)

    conn.commit()

def save_message(user_id, sender, msg):
    conn = get_db()
    c = conn.cursor()
    c.execute(
        "INSERT INTO messages (user_id, sender, message) VALUES (?, ?, ?)",
        (user_id, sender, msg)
    )
    conn.commit()
