import { RiCloseLine, RiDeleteBin6Line } from "react-icons/ri";

function Sidebar({
  sessions,
  sessionId,
  loading,
  open,
  onClose,
  onSelectSession,
  onDeleteSession,
}) {
  return (
    <aside id="history" className={`sidebar ${open ? "open" : ""}`}>
      <div className="history-heading">
        <h2>Your chats</h2>
        <button
          className="close-menu"
          onClick={onClose}
          aria-label="Close history"
        >
          <RiCloseLine />
        </button>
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
    </aside>
  );
}

export default Sidebar;
