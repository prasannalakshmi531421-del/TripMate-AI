import { useState } from "react";
import { AlertCircle, Loader2, MessageSquareHeart, Send } from "lucide-react";
import { useTranslation } from "react-i18next";
import { planTrip } from "../api";

export default function AssistantPage({
  threadId,
  setThreadId,
  messages,
  setMessages,
  setAgentOutputs,
  setLatestReply,
}) {
  const { t } = useTranslation();
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;
    setError("");

    const userMsg = input.trim();
    setMessages((prev) => [...prev, { role: "human", content: userMsg }]);
    setInput("");
    setLoading(true);

    try {
      const res = await planTrip({
        thread_id: threadId || null,
        message: userMsg,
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

  return (
    <div className="mx-auto flex h-[calc(100vh-88px)] max-w-4xl flex-col px-4 py-6 sm:px-8">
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

      <div className="flex flex-1 flex-col overflow-hidden rounded-3xl border border-[#E8DCC8] bg-[#FCFAF6] shadow-sm">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <MessageSquareHeart className="mb-3 h-10 w-10 text-[#C77B55]" />
              <p className="text-sm font-semibold text-[#513A2E]">{t("assistant.emptyTitle")}</p>
              <p className="mt-1 max-w-sm text-xs text-[#A88B73]">{t("assistant.emptyHint")}</p>
            </div>
          ) : (
            messages.map((m, idx) => (
              <div
                key={idx}
                className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === "human"
                    ? "ml-auto bg-[#C77B55] text-white"
                    : "mr-auto border border-[#E8DCC8] bg-white text-[#513A2E]"
                }`}
              >
                {m.content}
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
      </div>
    </div>
  );
}
