# Askora AI – Intelligent AI Chatbot

Askora AI is an AI-powered chatbot built using React, FastAPI, Python, and Google's Gemini API. It provides an interactive chat experience with persistent conversation history and session management.

## Features

- AI-powered conversations using Google Gemini.
- Real-time chat responses.
- Persistent chat history using SQLite.
- Multiple chat sessions.
- Create new conversations.
- Switch between previous conversations.
- Clear chat history.
- Delete individual conversations.
- Markdown-rendered AI responses.
- Responsive light UI.

## Tech Stack

**Frontend**

- React
- Vite
- JavaScript
- CSS
- React Markdown

**Backend**

- Python
- FastAPI
- Google Gemini API
- SQLite
- Pydantic

## Project Structure

```text
askora-ai/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   └── database.py
│   ├── requirements.txt
│   └── .env.example
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ChatInput.jsx
│   │   │   ├── MessageList.jsx
│   │   │   ├── Sidebar.jsx
│   │   │   └── WelcomeScreen.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── main.jsx
│   ├── package.json
│   └── index.html
│
├── .gitignore
└── README.md
```

## Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/52525Rohit/askora-ai.git
cd askora-ai
```

### 2. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate virtual environment on Windows:

```powershell
.\venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Copy `backend/.env.example` to `backend/.env` and add your key.

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Get your API key from [Google AI Studio](https://aistudio.google.com/apikey).

### 4. Run Backend

```bash
uvicorn app.main:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### 5. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## API Endpoints

| Method | Endpoint                 | Description           |
| ------ | ------------------------ | --------------------- |
| GET    | `/`                      | Check backend status  |
| POST   | `/chat`                  | Send a chat message   |
| GET    | `/sessions`              | Get all chat sessions |
| GET    | `/sessions/{session_id}` | Get session messages  |
| DELETE | `/chat/{session_id}`     | Clear chat history    |

Every endpoint except `/` needs an `X-User-Id` header with a UUID. The frontend creates one per browser and keeps it in `localStorage`, so each browser only sees its own chats. This is not a login: anyone who knows an ID can use it.

## Environment Variables

| Variable         | Description           |
| ---------------- | --------------------- |
| `GEMINI_API_KEY` | Google Gemini API key |

## Future Improvements

- User authentication
- Streaming AI responses
- Chat export functionality
- Conversation search
- Cloud deployment

## Author

**Rohit Kumar**

GitHub: [@52525Rohit](https://github.com/52525Rohit)

---

If you find this project useful, consider giving it a star ⭐.
