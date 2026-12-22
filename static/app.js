const chatForm = document.getElementById("chatForm");
const messageInput = document.getElementById("messageInput");
const chatHistory = document.getElementById("chatHistory");
const statusBadge = document.getElementById("statusBadge");
const threadIdInput = document.getElementById("threadIdInput");
const loadThreadBtn = document.getElementById("loadThreadBtn");
const newThreadBtn = document.getElementById("newThreadBtn");
const agentTabsSection = document.getElementById("agentTabsSection");
const agentOutputContent = document.getElementById("agentOutputContent");

let latestAgentOutputs = {};
let activeAgent = "flights";

function appendMessage(role, text) {
  const div = document.createElement("div");
  div.className = `message ${role}`;
  div.textContent = text;
  chatHistory.appendChild(div);
  chatHistory.scrollTop = chatHistory.scrollHeight;
}

function setLoading(isLoading) {
  statusBadge.textContent = isLoading ? "Agents Collaborating..." : "Ready";
  statusBadge.classList.toggle("loading", isLoading);
  document.getElementById("sendBtn").disabled = isLoading;
}

function renderAgentTab(agentName) {
  activeAgent = agentName;
  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.agent === agentName);
  });
  const data = latestAgentOutputs[agentName];
  agentOutputContent.textContent = data ? data.summary || JSON.stringify(data, null, 2) : "No output yet for this agent.";
}

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => renderAgentTab(btn.dataset.agent));
});

newThreadBtn.addEventListener("click", () => {
  threadIdInput.value = "";
  chatHistory.innerHTML = "";
  latestAgentOutputs = {};
  agentTabsSection.classList.add("hidden");
  appendMessage("assistant", "Started a new trip thread. Describe your next destination!");
});

loadThreadBtn.addEventListener("click", async () => {
  const threadId = threadIdInput.value.trim();
  if (!threadId) return;
  setLoading(true);
  try {
    const res = await fetch(`/api/threads/${encodeURIComponent(threadId)}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    chatHistory.innerHTML = "";
    (data.messages || []).forEach((m) => {
      const role = m.role === "human" ? "user" : "assistant";
      appendMessage(role, m.content);
    });
    latestAgentOutputs = data.agent_outputs || {};
    if (Object.keys(latestAgentOutputs).length > 0) {
      agentTabsSection.classList.remove("hidden");
      renderAgentTab(activeAgent);
    }
  } catch (err) {
    appendMessage("assistant", `Failed to load thread: ${err.message}`);
  } finally {
    setLoading(false);
  }
});

chatForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const message = messageInput.value.trim();
  if (!message) return;

  appendMessage("user", message);
  messageInput.value = "";
  setLoading(true);

  const prefsRaw = document.getElementById("preferences").value.trim();
  const preferences = prefsRaw ? prefsRaw.split(",").map((s) => s.trim()).filter(Boolean) : [];
  const budgetVal = document.getElementById("budgetUsd").value;

  const payload = {
    thread_id: threadIdInput.value.trim() || null,
    message,
    origin: document.getElementById("origin").value.trim() || null,
    destination: document.getElementById("destination").value.trim() || null,
    start_date: document.getElementById("startDate").value || null,
    end_date: document.getElementById("endDate").value || null,
    travelers: parseInt(document.getElementById("travelers").value || "1", 10),
    budget_usd: budgetVal ? parseFloat(budgetVal) : null,
    preferences,
  };

  try {
    const res = await fetch("/api/plan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `HTTP ${res.status}`);
    }
    const data = await res.json();
    threadIdInput.value = data.thread_id;
    appendMessage("assistant", data.reply);
    latestAgentOutputs = data.agent_outputs || {};
    if (Object.keys(latestAgentOutputs).length > 0) {
      agentTabsSection.classList.remove("hidden");
      renderAgentTab(activeAgent);
    }
  } catch (err) {
    appendMessage("assistant", `Error: ${err.message}`);
  } finally {
    setLoading(false);
  }
});
