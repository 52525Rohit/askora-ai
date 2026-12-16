import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { RiDeleteBin6Line } from "react-icons/ri";
import "./App.css";

const API_URL = "http://127.0.0.1:8000";

const suggestions = [
  {
    icon: "💻",
    title: "Explain a concept",
    prompt: "Explain React hooks with simple examples.",
  },
  {
    icon: "🐍",
    title: "Help me with coding",
    prompt: "Give me a beginner-friendly Python coding challenge.",
  },
  {
    icon: "🚀",
    title: "Build something",
    prompt: "Suggest a practical full-stack project I can build.",
  },
  {
    icon: "🧠",
    title: "Learn something new",
    prompt: "Explain how large language models work in simple words.",
  },
];

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const loadSessions = async () => {
    try {
      const response = await fetch(`${API_URL}/sessions`);

      if (!response.ok) {
        throw new Error("Failed to load sessions.");
      }

      const data = await response.json();
      setSessions(data.sessions);
    } catch (err) {
      console.error("Session Error:", err);
      setError("Unable to load previous conversations.");
    }
  };

  const newChat = () => {
    if (loading) return;

    setSessionId(crypto.randomUUID());
    setMessages([]);
    setMessage("");
    setError("");
  };

  const selectSession = async (selectedSessionId) => {
    if (loading) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/sessions/${selectedSessionId}`);

      if (!response.ok) {
        throw new Error("Failed to load conversation.");
      }

      const data = await response.json();

      setSessionId(selectedSessionId);
      setMessages(
        data.messages.map((item) => ({
          role: item.role === "user" ? "user" : "assistant",
          text: item.message,
        })),
      );
    } catch (err) {
      console.error("Load Chat Error:", err);
      setError("Unable to load this conversation.");
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();

    if (!message.trim() || loading) return;

    const userMessage = message.trim();

    setMessages((prev) => [...prev, { role: "user", text: userMessage }]);

    setMessage("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          session_id: sessionId,
          message: userMessage,
        }),
      });

      if (!response.ok) {
        throw new Error("AI service is unavailable.");
      }

      const data = await response.json();

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: data.answer },
      ]);

      await loadSessions();
    } catch (err) {
      console.error("Chat Error:", err);

      setMessages((prev) => prev.slice(0, -1));
      setError(
        "Unable to connect to AI. Please check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const clearChat = async () => {
    if (loading || messages.length === 0) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/chat/${sessionId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to clear chat.");
      }

      setMessages([]);
      await loadSessions();
    } catch (err) {
      console.error("Clear Chat Error:", err);
      setError("Unable to clear chat. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const deleteSession = async (selectedSessionId) => {
    if (loading) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?",
    );

    if (!confirmed) return;

    try {
      setLoading(true);
      setError("");

      const response = await fetch(`${API_URL}/chat/${selectedSessionId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete conversation.");
      }

      if (sessionId === selectedSessionId) {
        setSessionId(crypto.randomUUID());
        setMessages([]);
        setMessage("");
      }

      await loadSessions();
    } catch (err) {
      console.error("Delete Session Error:", err);
      setError("Unable to delete conversation. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h2>Askora AI</h2>
            <span>Your AI workspace</span>
          </div>
        </div>

        <button
          className="new-chat-button"
          onClick={newChat}
          disabled={loading}
        >
          <span>＋</span> New conversation
        </button>

        <div className="history-heading">
          <span>YOUR HISTORY</span>
          <span>{sessions.length}</span>
        </div>

        <div className="sessions-list">
          {sessions.length === 0 ? (
            <p className="empty-sessions">
              Your conversations will appear here.
            </p>
          ) : (
            sessions.map((session) => (
              <div
                key={session.session_id}
                className={`session-item ${
                  sessionId === session.session_id ? "active" : ""
                }`}
              >
                <button
                  className="session-select-button"
                  onClick={() => selectSession(session.session_id)}
                  disabled={loading}
                >
                  <span className="session-title">{session.title}</span>
                  <small>{session.message_count} messages</small>
                </button>

                <button
                  className="delete-session-button"
                  onClick={() => deleteSession(session.session_id)}
                  disabled={loading}
                  title="Delete conversation"
                  aria-label="Delete conversation"
                >
                  <RiDeleteBin6Line />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer">
          <div className="online-dot"></div>
          <span>AI assistant is ready</span>
        </div>
      </aside>

      <main className="main-chat">
        <header className="chat-header">
          <div>
            <span className="header-label">WORKSPACE</span>
            <h1>AI Assistant</h1>
          </div>

          <button
            className="clear-button"
            onClick={clearChat}
            disabled={loading || messages.length === 0}
          >
            <span>↻</span> Clear chat
          </button>
        </header>

        <section className="chat-messages">
          {messages.length === 0 && (
            <div className="welcome-screen">
              <div className="welcome-icon">✦</div>
              <span className="welcome-eyebrow">
                YOUR PERSONAL AI ASSISTANT
              </span>
              <h2>
                What can I help you
                <br />
                with today?
              </h2>
              <p>
                Ask a question, explore an idea, or start building something
                amazing.
              </p>

              <div className="suggestion-grid">
                {suggestions.map((item) => (
                  <button
                    className="suggestion-card"
                    key={item.title}
                    onClick={() => setMessage(item.prompt)}
                    disabled={loading}
                  >
                    <span className="suggestion-icon">{item.icon}</span>
                    <strong>{item.title}</strong>
                    <small>{item.prompt}</small>
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((item, index) => (
            <div key={index} className={`message ${item.role}`}>
              {item.role === "assistant" && (
                <div className="assistant-avatar">✦</div>
              )}

              <div className="message-content">
                {item.role === "assistant" && (
                  <span className="message-author">Nova AI</span>
                )}
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {item.text}
                </ReactMarkdown>
              </div>
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="assistant-avatar">✦</div>
              <div className="message-content loading-message">
                <span className="message-author">Nova AI</span>
                <div className="loading-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}

          <div ref={messagesEndRef} />
        </section>

        <div className="composer-area">
          <form className="chat-input" onSubmit={sendMessage}>
            <input
              type="text"
              placeholder="Message Nova AI..."
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              disabled={loading}
            />

            <button
              type="submit"
              disabled={loading || !message.trim()}
              aria-label="Send message"
            >
              ↑
            </button>
          </form>
          <p className="composer-note">
            Nova AI can make mistakes. Check important information.
          </p>
        </div>
      </main>
    </div>
  );
}

export default App;
