import { useEffect, useState } from "react";
import { Clock, History, Loader2, RefreshCw } from "lucide-react";
import { getThread, listThreads } from "../api";

export default function HistoryPage({ onRestoreThread }) {
  const [threads, setThreads] = useState([]);
  const [loading, setLoading] = useState(true);
  const [restoringId, setRestoringId] = useState(null);
  const [error, setError] = useState("");

  const fetchThreads = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await listThreads();
      setThreads(data);
    } catch (err) {
      setError(err.message || "Failed to load trip history.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, []);

  const handleRestore = async (threadId) => {
    setRestoringId(threadId);
    try {
      const data = await getThread(threadId);
      onRestoreThread(data);
    } catch (err) {
      setError(err.message || "Failed to restore thread.");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">Saved Trip History</h2>
          <p className="mt-1 text-sm text-slate-400">
            Restore any previous planning session by its unique thread ID.
          </p>
        </div>
        <button
          onClick={fetchThreads}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-medium text-slate-200 hover:bg-slate-800"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-300">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-slate-400">
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          Loading saved trips...
        </div>
      ) : threads.length === 0 ? (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 py-16 text-center">
          <History className="mx-auto mb-3 h-10 w-10 text-slate-600" />
          <p className="text-sm font-medium text-slate-300">No saved trip sessions yet</p>
          <p className="mt-1 text-xs text-slate-500">
            Start a trip in the AI Trip Planner to persist it here.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {threads.map((t) => (
            <div
              key={t.thread_id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/70 p-5"
            >
              <div>
                <h3 className="text-base font-semibold text-white">{t.title}</h3>
                <p className="mt-1 font-mono text-xs text-sky-400">{t.thread_id}</p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                  {t.start_date && <span>From: {t.start_date}</span>}
                  {t.end_date && <span>To: {t.end_date}</span>}
                  {t.budget_usd && <span>Budget: ${t.budget_usd}</span>}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-3">
                <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(t.updated_at).toLocaleString()}
                </span>
                <button
                  onClick={() => handleRestore(t.thread_id)}
                  disabled={restoringId === t.thread_id}
                  className="rounded-lg bg-sky-500 px-3.5 py-1.5 text-xs font-semibold text-slate-950 hover:bg-sky-400 disabled:opacity-60"
                >
                  {restoringId === t.thread_id ? "Restoring..." : "Restore Session"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
