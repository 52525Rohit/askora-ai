
from fastapi import FastAPI, HTTPException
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

# Load environment variables
load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise RuntimeError("GEMINI_API_KEY is missing.")


# Initialize FastAPI
app = FastAPI(title="AI Chatbot API")

# Initialize database
create_table()


# CORS configuration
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


# Initialize Gemini
client = genai.Client(api_key=api_key)


# Request model
class ChatRequest(BaseModel):
    message: str
    session_id: str


# Home API
@app.get("/")
def home():
    return {
        "message": "AI Chatbot Backend is Running!"
    }


# Get all chat sessions
@app.get("/sessions")
def get_sessions():
    return {
        "sessions": get_all_sessions()
    }

@app.get("/sessions/{session_id}")
def get_session(session_id: str):
    return {
        "session_id": session_id,
        "messages": get_session_messages(session_id)
    }


# Chat API
@app.post("/chat")
def chat(request: ChatRequest):

    try:
        # Load previous conversation
        history = get_messages(request.session_id)

        # Add current user message
        history.append({
            "role": "user",
            "parts": [{"text": request.message}]
        })

        # Generate AI response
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

        # Save user message
        save_message(
            request.session_id,
            "user",
            request.message
        )

        # Save AI response
        save_message(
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


# Clear chat API
@app.delete("/chat/{session_id}")
def clear_chat(session_id: str):

    delete_messages(session_id)

    return {
        "message": "Chat history cleared successfully!",
        "session_id": session_id
    }
