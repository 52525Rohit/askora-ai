import {
  RiBookOpenLine,
  RiCodeSSlashLine,
  RiHammerLine,
  RiLightbulbLine,
} from "react-icons/ri";

const suggestions = [
  {
    icon: <RiLightbulbLine />,
    title: "Explain a concept",
    prompt: "Explain React hooks with simple examples.",
  },
  {
    icon: <RiCodeSSlashLine />,
    title: "Help me with coding",
    prompt: "Give me a beginner-friendly Python coding challenge.",
  },
  {
    icon: <RiHammerLine />,
    title: "Build something",
    prompt: "Suggest a practical full-stack project I can build.",
  },
  {
    icon: <RiBookOpenLine />,
    title: "Learn something new",
    prompt: "Explain how large language models work in simple words.",
  },
];

function WelcomeScreen({ loading, onSelectPrompt }) {
  return (
    <div className="welcome-screen">
      <h2>What can I help you with today?</h2>
      <p>Ask a question below, or start with one of these.</p>

      <div className="suggestion-list">
        {suggestions.map((item) => (
          <button
            className="suggestion"
            key={item.title}
            onClick={() => onSelectPrompt(item.prompt)}
            disabled={loading}
          >
            <span className="suggestion-icon">{item.icon}</span>
            <span>
              <strong>{item.title}</strong>
              <small>{item.prompt}</small>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default WelcomeScreen;
