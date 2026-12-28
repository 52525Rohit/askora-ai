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

function WelcomeScreen({ loading, onSelectPrompt }) {
  return (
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
            onClick={() => onSelectPrompt(item.prompt)}
            disabled={loading}
          >
            <span className="suggestion-icon">{item.icon}</span>
            <strong>{item.title}</strong>
            <small>{item.prompt}</small>
          </button>
        ))}
      </div>
    </div>
  );
}

export default WelcomeScreen;
