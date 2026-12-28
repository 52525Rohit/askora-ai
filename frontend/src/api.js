const API_URL =
  import.meta.env.VITE_API_URL || "https://askora-ai-ox65.onrender.com";

async function request(path, options) {
  const response = await fetch(`${API_URL}${path}`, options);

  if (!response.ok) {
    throw new Error(`Request to ${path} failed (${response.status}).`);
  }

  return response.json();
}

export const getSessions = () => request("/sessions");

export const getSession = (sessionId) => request(`/sessions/${sessionId}`);

export const sendMessage = (sessionId, message) =>
  request("/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id: sessionId, message }),
  });

export const deleteSession = (sessionId) =>
  request(`/chat/${sessionId}`, { method: "DELETE" });
