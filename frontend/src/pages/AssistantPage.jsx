import { useMemo, useState } from "react";
import {
  AlertCircle,
  Copy,
  Hotel,
  Loader2,
  MessageSquareHeart,
  Plane,
  RefreshCw,
  Save,
  Send,
  Trash2,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { planTrip } from "../api";

export default function AssistantPage({
  threadId,
  setThreadId,
  messages,
  setMessages,
  setAgentOutputs,
  setLatestReply,
  preferredLanguage = "en",
  preferredCurrency = "INR",
}) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [savedMessage, setSavedMessage] = useState("");

  const flightResults = useMemo(
    () => agentOutputs?.flights?.aviationstack_raw?.flights || [],
    [agentOutputs]
  );
  const hotelSources = useMemo(
    () => agentOutputs?.hotels?.sources || [],
    [agentOutputs]
  );

  const sendMessage = async (text) => {
    const userMsg = text.trim();
    if (!userMsg || loading) return;
    setError("");
    setSavedMessage("");
    setMessages((prev) => [...prev, { role: "human", content: userMsg }]);
    setLoading(true);

    try {
      const res = await planTrip({
        thread_id: threadId || null,
        message: userMsg,
        preferred_language: preferredLanguage,
        preferred_currency: preferredCurrency,
      });
      setThreadId(res.thread_id);
      setLatestReply(res.reply);
      setAgentOutputs(res.agent_outputs || {});
      setMessages((prev) => [...prev, { role: "ai", content: res.reply }]);
    } catch (err) {
      setError(err.message || "Failed to reach AI Travel Assistant.");
    } finally {
      setLoading(false);
    }
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    await sendMessage(input);
    setInput("");
  };

  const copyMessage = async (content, index) => {
    try {
      await navigator.clipboard.writeText(content);
      setCopiedIndex(index);
      window.setTimeout(() => setCopiedIndex(null), 1500);
    } catch {
      setError("Copy is not available in this browser.");
    }
  };

  const saveMessage = (content) => {
    const saved = JSON.parse(localStorage.getItem("tripmate_saved_responses") || "[]");
    saved.unshift({ content, savedAt: new Date().toISOString(), threadId });
    localStorage.setItem("tripmate_saved_responses", JSON.stringify(saved.slice(0, 50)));
    setSavedMessage("Response saved");
  };

  const regenerateLast = async () => {
    const lastHuman = [...messages].reverse().find((message) => message.role === "human");
    if (lastHuman) await sendMessage(lastHuman.content);
  };

  const clearConversation = () => {
    setMessages([]);
    setAgentOutputs({});
    setLatestReply("");
    setThreadId("");
    setError("");
  };

  return (
    <div className="mx-auto flex h-[calc(100vh-88px)] max-w-[1500px] flex-col px-4 py-6 sm:px-6 lg:px-8">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="font-editorial text-2xl font-bold text-[#513A2E]">
            {t("assistant.title")}
          </h1>
          <p className="text-xs text-[#A88B73]">{t("assistant.subtitle")}</p>
        </div>
        {threadId && (
          <span className="rounded-full border border-[#E8DCC8] bg-white px-3 py-1 font-mono text-xs text-[#513A2E]">
            Thread: {threadId.slice(0, 8)}...
          </span>
        )}
      </div>

      <div className="grid min-h-0 flex-1 gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex min-h-0 flex-col overflow-hidden rounded-3xl border border-[#E8DCC8] bg-[#FCFAF6] shadow-sm">
        <div className="flex items-center justify-end gap-2 border-b border-[#E8DCC8] px-4 py-2">
          <button
            type="button"
            onClick={regenerateLast}
            disabled={loading || !messages.length}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#A88B73] hover:bg-[#F8F3EA] disabled:opacity-40"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </button>
          <button
            type="button"
            onClick={clearConversation}
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[#A88B73] hover:bg-[#F8F3EA]"
          >
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <MessageSquareHeart className="mb-3 h-10 w-10 text-[#C77B55]" />
              <p className="text-sm font-semibold text-[#513A2E]">{t("assistant.emptyTitle")}</p>
              <p className="mt-1 max-w-sm text-xs text-[#A88B73]">{t("assistant.emptyHint")}</p>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div key={idx} className={`flex ${m.role === "human" ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    m.role === "human"
                      ? "bg-[#C77B55] text-white"
                      : "border border-[#E8DCC8] bg-white text-[#513A2E]"
                  }`}
                >
                  {m.content}
                  {m.role !== "human" && (
                    <div className="mt-3 flex gap-2 border-t border-[#E8DCC8]/70 pt-2">
                      <button type="button" onClick={() => copyMessage(m.content, idx)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A88B73]">
                        <Copy className="h-3 w-3" /> {copiedIndex === idx ? "Copied" : "Copy"}
                      </button>
                      <button type="button" onClick={() => saveMessage(m.content)} className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A88B73]">
                        <Save className="h-3 w-3" /> Save
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {error && (
          <div className="mx-5 mb-2 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <form onSubmit={handleSend} className="flex gap-3 border-t border-[#E8DCC8] bg-white p-4">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t("assistant.placeholder")}
            disabled={loading}
            className="flex-1 rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] placeholder-[#A88B73] focus:border-[#C77B55] focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl bg-[#C77B55] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#b56a45] disabled:opacity-60"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            {t("assistant.send")}
          </button>
        </form>
        {savedMessage && <p className="bg-emerald-50 px-4 py-2 text-center text-xs font-semibold text-emerald-700">{savedMessage}</p>}
      </div>

      <aside className="hidden min-h-0 space-y-4 overflow-y-auto lg:block">
        <section className="rounded-2xl border border-[#E8DCC8] bg-white p-4">
          <div className="mb-3 flex items-center gap-2">
            <Plane className="h-4 w-4 text-[#C77B55]" />
            <h2 className="text-sm font-bold text-[#513A2E]">Flight results</h2>
          </div>
          {flightResults.length ? (
            <div className="space-y-2">
              {flightResults.slice(0, 4).map((flight, index) => (
                <div key={`${flight.flight_number || "flight"}-${index}`} className="rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] p-3 text-xs text-[#513A2E]">
                  <p className="font-bold">{flight.airline}</p>
                  <p className="mt-1 text-[#A88B73]">
                    {flight.departure_iata || "—"} → {flight.arrival_iata || "—"} · {flight.flight_number || "N/A"}
                  </p>
                  {flight.departure_scheduled && (
                    <p className="mt-1 text-[#A88B73]">{flight.departure_scheduled}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#A88B73]">
              {agentOutputs?.flights?.aviationstack_raw?.error || "No verified flight results returned."}
            </p>
          )}
        </section>

        <section className="rounded-2xl border border-[#E8DCC8] bg-white p-4">
          <div className="mb-3 flex items-center gap-2">
            <Hotel className="h-4 w-4 text-[#C77B55]" />
            <h2 className="text-sm font-bold text-[#513A2E]">Hotel research</h2>
          </div>
          {hotelSources.length ? (
            <div className="space-y-2">
              {hotelSources.slice(0, 4).map((source) => (
                <a key={source} href={source} target="_blank" rel="noreferrer" className="block truncate rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-3 py-2 text-xs text-[#C77B55] hover:underline">
                  {source}
                </a>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#A88B73]">No hotel sources returned.</p>
          )}
        </section>

        {agentOutputs?.itinerary?.summary && (
          <section className="rounded-2xl border border-[#E8DCC8] bg-white p-4">
            <h2 className="mb-2 text-sm font-bold text-[#513A2E]">Itinerary preview</h2>
            <p className="line-clamp-6 whitespace-pre-wrap text-xs leading-relaxed text-[#A88B73]">
              {agentOutputs.itinerary.summary}
            </p>
          </section>
        )}
      </aside>
      </div>
    </div>
  );
}
