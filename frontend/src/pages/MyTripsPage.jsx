import { useEffect, useState } from "react";
import { Briefcase, Calendar, Clock, Loader2, RefreshCw } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getThread, listThreads } from "../api";
import { formatCurrency } from "../utils/currency";

export default function MyTripsPage({ onRestoreThread, currency = "INR" }) {
  const { t } = useTranslation();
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
      setError(err.message || "Failed to load saved trips.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, []);

  const handleRestore = async (trip) => {
    setRestoringId(trip.thread_id);
    try {
      const data = await getThread(trip.thread_id);
      onRestoreThread(data, trip);
    } catch (err) {
      setError(err.message || "Failed to restore trip session.");
    } finally {
      setRestoringId(null);
    }
  };

  return (
    <div className="space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-[#513A2E]">{t("trips.title")}</h1>
          <p className="mt-1 text-sm text-[#A88B73]">{t("trips.subtitle")}</p>
        </div>
        <button
          onClick={fetchThreads}
          className="inline-flex items-center gap-2 rounded-xl border border-[#E8DCC8] bg-white px-4 py-2 text-xs font-semibold text-[#513A2E] hover:bg-[#F8F3EA]"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          {t("trips.refresh")}
        </button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20 text-[#A88B73]">
          <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#C77B55]" />
          {t("trips.loading")}
        </div>
      ) : threads.length === 0 ? (
        <div className="rounded-3xl border border-[#E8DCC8] bg-[#FCFAF6] py-16 text-center">
          <Briefcase className="mx-auto mb-3 h-10 w-10 text-[#A88B73]" />
          <p className="text-base font-semibold text-[#513A2E]">{t("trips.emptyTitle")}</p>
          <p className="mt-1 text-xs text-[#A88B73]">{t("trips.emptyHint")}</p>
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {threads.map((trip) => (
            <div
              key={trip.thread_id}
              className="flex flex-col justify-between rounded-2xl border border-[#E8DCC8] bg-white p-6 shadow-sm transition hover:border-[#C77B55]"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-editorial text-xl font-bold text-[#513A2E]">
                    {trip.title}
                  </h3>
                  <span className="rounded-full bg-[#F8F3EA] px-2.5 py-1 font-mono text-[11px] text-[#C77B55]">
                    {trip.thread_id.slice(0, 8)}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap gap-3 text-xs text-[#A88B73]">
                  {trip.start_date && (
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {trip.start_date} {trip.end_date ? `→ ${trip.end_date}` : ""}
                    </span>
                  )}
                  {trip.budget_usd && (
                    <span className="inline-flex items-center gap-1 font-semibold text-[#513A2E]">
                      {formatCurrency(trip.budget_usd, currency)}
                    </span>
                  )}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E8DCC8] pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#A88B73]">
                  <Clock className="h-3.5 w-3.5" />
                  {new Date(trip.updated_at).toLocaleString()}
                </span>
                <button
                  onClick={() => handleRestore(trip)}
                  disabled={restoringId === trip.thread_id}
                  className="rounded-xl bg-[#C77B55] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b56a45] disabled:opacity-60"
                >
                  {restoringId === trip.thread_id
                    ? t("trips.restoring")
                    : t("trips.continuePlanning")}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
