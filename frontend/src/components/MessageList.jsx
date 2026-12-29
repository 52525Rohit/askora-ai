import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

function MessageList({ messages, loading }) {
  return (
    <>
      {messages.map((item, index) => (
        <div key={index} className={`message ${item.role}`}>
          {item.role === "assistant" && (
            <img className="assistant-avatar" src="/favicon.svg" alt="" />
          )}

          <div className="message-content">
            {item.role === "assistant" && (
              <span className="message-author">Askora AI</span>
            )}
            <ReactMarkdown remarkPlugins={[remarkGfm]}>
              {item.text}
            </ReactMarkdown>
          </div>
        </div>
      ))}

      {loading && (
        <div className="message assistant">
          <img className="assistant-avatar" src="/favicon.svg" alt="" />
          <div className="message-content loading-message">
            <span className="message-author">Askora AI</span>
            <div className="loading-indicator">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default MessageList;
