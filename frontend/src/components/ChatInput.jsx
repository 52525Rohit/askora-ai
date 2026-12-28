function ChatInput({ message, loading, onChange, onSubmit }) {
  return (
    <div className="composer-area">
      <form className="chat-input" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Message Nova AI..."
          value={message}
          onChange={(e) => onChange(e.target.value)}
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
  );
}

export default ChatInput;
