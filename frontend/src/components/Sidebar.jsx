import { RiDeleteBin6Line } from "react-icons/ri";

function Sidebar({
  sessions,
  sessionId,
  loading,
  onNewChat,
  onSelectSession,
  onDeleteSession,
}) {
  return (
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
        onClick={onNewChat}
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
                onClick={() => onSelectSession(session.session_id)}
                disabled={loading}
              >
                <span className="session-title">{session.title}</span>
                <small>{session.message_count} messages</small>
              </button>

              <button
                className="delete-session-button"
                onClick={() => onDeleteSession(session.session_id)}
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
  );
}

export default Sidebar;
