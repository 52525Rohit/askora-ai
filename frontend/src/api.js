const API_URL =
  import.meta.env.VITE_API_URL || "https://askora-ai-ox65.onrender.com";

function getUserId() {
  let id = localStorage.getItem("userId");
  if (!id) {
    id = crypto.randomUUID();
    localStorage.setItem("userId", id);
  }
  return id;
}

async function request(path, options = {}) {
  const headers = { ...options.headers, "X-User-Id": getUserId() };
  const response = await fetch(`${API_URL}${path}`, { ...options, headers });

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
