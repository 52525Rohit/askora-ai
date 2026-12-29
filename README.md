# Askora AI

A full-stack AI chatbot with saved conversations, built with React, FastAPI and the Google Gemini API.

[Backend API](https://askora-ai-ox65.onrender.com) · [API docs](https://askora-ai-ox65.onrender.com/docs)

![Askora AI welcome screen with suggested prompts](docs/screenshot.png)

## Features

- **Context-aware chat:** earlier messages in a conversation are sent to Gemini, so follow-up questions work.
- **Multiple conversations:** start, reopen, clear and delete chats from the history panel.
- **Saved history:** messages are stored in SQLite.
- **Separate history per browser:** each browser only sees its own chats.
- **Markdown answers:** lists, tables and code blocks are rendered.
- **Responsive layout:** works on desktop and mobile.

## Tech stack

| Layer    | Technologies                                |
| -------- | ------------------------------------------- |
| Frontend | React 19, Vite, CSS, React Markdown         |
| Backend  | Python, FastAPI, Pydantic, Google GenAI SDK |
| Database | SQLite                                      |
| Hosting  | Render (backend)                            |

## How it works

```mermaid
flowchart LR
    UI[React frontend] -->|REST + X-User-Id| API[FastAPI backend]
    API -->|read and save messages| DB[(SQLite)]
    API -->|history + new message| AI[Gemini API]
```

1. The frontend creates a UUID for the browser, keeps it in `localStorage` and sends it with every request.
2. The backend loads that conversation's history and sends it to Gemini with the new message.
3. When Gemini answers, both the question and the answer are saved and the answer is returned.

## Run locally

You need Python 3, Node.js 20.19+ (or 22.12+) and a [Gemini API key](https://aistudio.google.com/apikey).

```bash
git clone https://github.com/52525Rohit/askora-ai.git
cd askora-ai
```

### Backend

```bash
cd backend
python -m venv venv
venv\Scripts\activate          # Windows
# source venv/bin/activate     # macOS / Linux
pip install -r requirements.txt
```

Copy `.env.example` to `.env`, set `GEMINI_API_KEY`, then start the server:

```bash
uvicorn app.main:app --reload
```

The API runs at http://127.0.0.1:8000, with interactive docs at http://127.0.0.1:8000/docs.

### Frontend

Create `frontend/.env.local` so the app uses your local backend. Without it, the frontend calls the deployed one.

```env
VITE_API_URL=http://127.0.0.1:8000
```

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Environment variables

| Variable         | Used by  | Required | Description                                              |
| ---------------- | -------- | -------- | -------------------------------------------------------- |
| `GEMINI_API_KEY` | Backend  | Yes      | Google Gemini API key                                    |
| `FRONTEND_URL`   | Backend  | No       | Deployed frontend URL, allowed by CORS                   |
| `VITE_API_URL`   | Frontend | No       | Backend URL. Defaults to the deployed backend on Render  |

## API

| Method | Endpoint                 | Description                           |
| ------ | ------------------------ | ------------------------------------- |
| GET    | `/`                      | Check that the backend is running     |
| POST   | `/chat`                  | Send a message and get an answer      |
| GET    | `/sessions`              | List conversations                    |
| GET    | `/sessions/{session_id}` | Get the messages in a conversation    |
| DELETE | `/chat/{session_id}`     | Delete a conversation's messages      |

Every endpoint except `/` needs an `X-User-Id` header containing a UUID:

```bash
curl -X POST http://127.0.0.1:8000/chat \
  -H "Content-Type: application/json" \
  -H "X-User-Id: 11111111-1111-4111-8111-111111111111" \
  -d '{"session_id": "demo", "message": "What is FastAPI?"}'
```

## Tests

The tests cover history isolation between users, the database migration, header validation and CORS. They use a fake Gemini client, so they make no API calls.

```bash
cd backend
python test_user_isolation.py
```

## Project structure

```text
askora-ai/
├── backend/
│   ├── app/
│   │   ├── main.py               # API routes and Gemini calls
│   │   └── database.py           # SQLite queries and migration
│   ├── test_user_isolation.py
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   └── src/
│       ├── components/           # Input, messages, history, welcome screen
│       ├── api.js                # Backend requests and browser ID
│       └── App.jsx               # App state and layout
└── docs/
    └── screenshot.png
```

## Known limitations

- The browser ID separates chats but is not a login. Anyone who knows an ID can read its chats.
- SQLite is a local file, so history is lost if the host does not keep its disk between deploys.

## Roadmap

- User accounts and login
- PostgreSQL for permanent storage
- Streaming responses
- Conversation search and export

## Author

**Rohit Kumar** · [@52525Rohit](https://github.com/52525Rohit)
