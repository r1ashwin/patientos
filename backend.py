from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
import uvicorn

from utils.db import get_db, init_db, save_message
from utils.model_loader import ModelHub
from utils.chat_engine import patient_reply

app = FastAPI(title="PatientOS Backend", version="10.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup():
    print("🔧 Initializing DB...")
    init_db()
    print("🤖 Loading all models...")
    ModelHub.load()
    print("🚀 Backend Ready.")


@app.post("/signup")
def signup(data: dict):
    username = data.get("username")
    name = data.get("name")
    age = data.get("age")
    gender = data.get("gender")

    if not username or not name:
        return {"error": "missing fields"}

    conn = get_db()
    c = conn.cursor()

    try:
        c.execute("INSERT INTO users (username, name, age, gender) VALUES (?, ?, ?, ?)",
                  (username, name, age, gender))
        conn.commit()
    except:
        return {"error": "username already exists"}

    return {"message": "Signup successful"}


@app.post("/login")
def login(data: dict):
    username = data.get("username")

    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT * FROM users WHERE username=?", (username,))
    row = c.fetchone()

    if not row:
        return {"error": "User not found"}

    return {"message": "Login successful", "user": dict(row)}


@app.post("/chat")
def chat(payload: dict):
    text = payload.get("message", "").strip()
    username = payload.get("person_id", "").strip()

    if not text:
        return {"reply": "Enter a message"}

    conn = get_db()
    c = conn.cursor()
    c.execute("SELECT id FROM users WHERE username=?", (username,))
    usr = c.fetchone()

    if not usr:
        return {"reply": "Invalid user"}

    user_id = usr["id"]

    reply = patient_reply(text)

    save_message(user_id, "user", text)
    save_message(user_id, "bot", reply)

    return {"reply": reply}


if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
