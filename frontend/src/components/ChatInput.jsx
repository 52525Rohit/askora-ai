import { RiArrowUpLine } from "react-icons/ri";

function ChatInput({ message, loading, onChange, onSubmit }) {
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      e.currentTarget.form.requestSubmit();
    }
  };

  return (
    <div className="composer-area">
      <form className="chat-input" onSubmit={onSubmit}>
        <textarea
          rows={1}
          placeholder="Message Askora AI..."
          aria-label="Message Askora AI"
          value={message}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={loading}
        />

        <button
          type="submit"
          disabled={loading || !message.trim()}
          aria-label="Send message"
        >
          <RiArrowUpLine />
        </button>
      </form>
      <p className="composer-note">
        Askora AI can make mistakes. Check important information.
      </p>
    </div>
  );
}

export default ChatInput;
