
from uuid import UUID

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from dotenv import load_dotenv

from .database import (
    create_table,
    save_message,
    get_messages,
    delete_messages,
    get_all_sessions,
    get_session_messages
)

import os

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY is missing.")


app = FastAPI(title="AI Chatbot API")

create_table()


app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        # Deployed frontend, e.g. https://askora.vercel.app
        os.getenv("FRONTEND_URL", "").rstrip("/"),
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


client = genai.Client(api_key=api_key)


# This only separates users, it is not a login. Anyone who knows an ID can use it.
def get_user_id(x_user_id: UUID = Header()):
    return str(x_user_id)


class ChatRequest(BaseModel):
    message: str
    session_id: str


@app.get("/")
def home():
    return {
        "message": "AI Chatbot Backend is Running!"
    }


@app.get("/sessions")
def get_sessions(user_id: str = Depends(get_user_id)):
    return {
        "sessions": get_all_sessions(user_id)
    }

@app.get("/sessions/{session_id}")
def get_session(session_id: str, user_id: str = Depends(get_user_id)):
    return {
        "session_id": session_id,
        "messages": get_session_messages(user_id, session_id)
    }


@app.post("/chat")
def chat(request: ChatRequest, user_id: str = Depends(get_user_id)):

    try:
        history = get_messages(user_id, request.session_id)

        history.append({
            "role": "user",
            "parts": [{"text": request.message}]
        })

        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=history,
            config={
                "system_instruction": """
                You are a helpful AI assistant.
                Explain technical topics in simple language.
                Give practical examples.
                Keep answers clear and well structured.
                """
            }
        )

        answer = response.text

        if not answer:
            raise ValueError("Empty response from AI provider.")

        save_message(
            user_id,
            request.session_id,
            "user",
            request.message
        )

        save_message(
            user_id,
            request.session_id,
            "model",
            answer
        )

        return {
            "session_id": request.session_id,
            "question": request.message,
            "answer": answer
        }

    except Exception:
        raise HTTPException(
            status_code=502,
            detail="AI service is temporarily unavailable. Please try again."
        )


@app.delete("/chat/{session_id}")
def clear_chat(session_id: str, user_id: str = Depends(get_user_id)):

    delete_messages(user_id, session_id)

    return {
        "message": "Chat history cleared successfully!",
        "session_id": session_id
    }
