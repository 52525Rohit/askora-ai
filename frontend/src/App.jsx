import { useState, useEffect, useRef } from "react";
import { RiAddLine, RiEraserLine, RiHistoryLine } from "react-icons/ri";
import * as api from "./api";
import ChatInput from "./components/ChatInput";
import MessageList from "./components/MessageList";
import Sidebar from "./components/Sidebar";
import WelcomeScreen from "./components/WelcomeScreen";
import "./App.css";

function App() {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [sessionId, setSessionId] = useState(() => crypto.randomUUID());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const messagesEndRef = useRef(null);

  useEffect(() => {
    loadSessions();
  }, []);

  useEffect(() => {
    if (messages.length === 0) {
      messagesEndRef.current?.parentElement.scrollTo(0, 0);
      return;
    }
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const loadSessions = async () => {
    try {
      const data = await api.getSessions();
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
    setMenuOpen(false);
  };

  const selectSession = async (selectedSessionId) => {
    if (loading) return;

    setMenuOpen(false);

    try {
      setLoading(true);
      setError("");

      const data = await api.getSession(selectedSessionId);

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
      const data = await api.sendMessage(sessionId, userMessage);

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

      await api.deleteSession(sessionId);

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

      await api.deleteSession(selectedSessionId);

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
      <header className="topbar">
        <img src="/favicon.svg" alt="" />
        <h1>Askora AI</h1>

        {messages.length > 0 && (
          <button
            className="bar-button"
            onClick={clearChat}
            disabled={loading}
            aria-label="Clear chat"
          >
            <RiEraserLine /> <span>Clear chat</span>
          </button>
        )}
        <button
          className="bar-button open-menu"
          onClick={() => setMenuOpen(true)}
          aria-label="History"
          aria-expanded={menuOpen}
          aria-controls="history"
        >
          <RiHistoryLine /> <span>History</span>
        </button>
        <button
          className="bar-button primary new-chat-button"
          onClick={newChat}
          disabled={loading}
          aria-label="New chat"
        >
          <RiAddLine /> <span>New chat</span>
        </button>
      </header>

      {menuOpen && (
        <div className="backdrop" onClick={() => setMenuOpen(false)} />
      )}

      <Sidebar
        sessions={sessions}
        sessionId={sessionId}
        loading={loading}
        open={menuOpen}
        onClose={() => setMenuOpen(false)}
        onSelectSession={selectSession}
        onDeleteSession={deleteSession}
      />

      <main className="main-chat">
        <section className="chat-messages">
          {messages.length === 0 && (
            <WelcomeScreen loading={loading} onSelectPrompt={setMessage} />
          )}

          <MessageList messages={messages} loading={loading} />

          {error && <div className="error-message" role="alert">{error}</div>}

          <div ref={messagesEndRef} />
        </section>

        <ChatInput
          message={message}
          loading={loading}
          onChange={setMessage}
          onSubmit={sendMessage}
        />
      </main>
    </div>
  );
}

export default App;
