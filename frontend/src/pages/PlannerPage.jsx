import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Compass,
  Hotel,
  IndianRupee,
  Loader2,
  MapPin,
  Plane,
  Sparkles,
  Users,
} from "lucide-react";
import { useTranslation } from "react-i18next";
import { planTrip } from "../api";

const TRAVEL_STYLES = [
  "Adventure",
  "Relaxation",
  "Family vacation",
  "Cultural exploration",
  "Food and culinary",
  "Nature and wildlife",
  "Romantic getaway",
];

export default function PlannerPage({
  prefillDestination = "",
  restoredTrip = null,
  threadId,
  setThreadId,
  setMessages,
  agentOutputs,
  setAgentOutputs,
  latestReply,
  setLatestReply,
  currency = "INR",
  defaultBudget = 150000,
}) {
  const { t, i18n } = useTranslation();
  const [origin, setOrigin] = useState("");
  const [destination, setDestination] = useState(prefillDestination);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [travelers, setTravelers] = useState(2);
  const [budgetAmount, setBudgetAmount] = useState(String(defaultBudget || 150000));
  const [travelStyle, setTravelStyle] = useState("Cultural exploration");
  const [preferences, setPreferences] = useState("");
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");

  useEffect(() => {
    if (prefillDestination) setDestination(prefillDestination);
  }, [prefillDestination]);

  useEffect(() => {
    if (!restoredTrip) return;
    if (restoredTrip.origin !== undefined && restoredTrip.origin !== null) {
      setOrigin(restoredTrip.origin);
    }
    if (restoredTrip.destination) setDestination(restoredTrip.destination);
    if (restoredTrip.start_date) setStartDate(restoredTrip.start_date);
    if (restoredTrip.end_date) setEndDate(restoredTrip.end_date);
    if (restoredTrip.travelers) setTravelers(restoredTrip.travelers);
    if (restoredTrip.budget_usd !== undefined && restoredTrip.budget_usd !== null) {
      setBudgetAmount(String(restoredTrip.budget_usd));
    }
  }, [restoredTrip]);

  const resultSections = [
    { id: "overview", label: t("planner.tabs.overview"), icon: Sparkles },
    { id: "flights", label: t("planner.tabs.flights"), icon: Plane },
    { id: "hotels", label: t("planner.tabs.hotels"), icon: Hotel },
    { id: "itinerary", label: t("planner.tabs.itinerary"), icon: Calendar },
    { id: "budget", label: t("planner.tabs.budget"), icon: IndianRupee },
    { id: "recommendations", label: t("planner.tabs.recommendations"), icon: Compass },
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!destination.trim()) {
      setError(t("planner.errDestination"));
      return;
    }

    const combinedMessage =
      notes.trim() ||
      `Plan a ${travelStyle.toLowerCase()} trip from ${origin || "India"} to ${destination} for ${travelers} traveler(s)${
        budgetAmount ? ` with a budget of ${budgetAmount} ${currency}` : ""
      }. Provide all cost estimates in ${currency}.`;

    setLoading(true);
    setMessages((prev) => [...prev, { role: "human", content: combinedMessage }]);

    try {
      const prefsList = [
        travelStyle,
        ...preferences
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      ];

      const res = await planTrip({
        thread_id: threadId || null,
        message: combinedMessage,
        origin: origin.trim() || null,
        destination: destination.trim(),
        start_date: startDate || null,
        end_date: endDate || null,
        travelers: Number(travelers) || 1,
        budget_usd: currency === "USD" ? Number(budgetAmount) : null,
        budget_inr: currency === "INR" ? Number(budgetAmount) : null,
        preferred_language: i18n.language || "en",
        preferred_currency: currency,
        preferences: prefsList,
      });

      setThreadId(res.thread_id);
      setLatestReply(res.reply);
      setMessages((prev) => [...prev, { role: "ai", content: res.reply }]);
      setAgentOutputs(res.agent_outputs || {});
      setActiveTab("overview");
    } catch (err) {
      setError(err.message || "Failed to generate travel plan. Please check the backend.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-[#513A2E]">
            {t("planner.title")}
          </h1>
          <p className="mt-1 text-sm text-[#A88B73]">{t("planner.subtitle")}</p>
        </div>
        {threadId && (
          <span className="rounded-full border border-[#E8DCC8] bg-white px-3.5 py-1.5 font-mono text-xs text-[#513A2E]">
            Thread: {threadId.slice(0, 8)}...
          </span>
        )}
      </div>

      {/* Multi-section Trip Planning Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-3xl border border-[#E8DCC8] bg-[#FCFAF6] p-6 shadow-sm sm:p-8"
      >
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("planner.startingLocation")}
            </label>
            <div className="relative">
              <MapPin className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#A88B73]" />
              <input
                type="text"
                value={origin}
                onChange={(e) => setOrigin(e.target.value)}
                placeholder="e.g. HYD, DEL, Mumbai"
                className="w-full rounded-xl border border-[#E8DCC8] bg-white py-2.5 pl-10 pr-3 text-sm text-[#513A2E] placeholder-[#A88B73]/70 focus:border-[#C77B55] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("planner.destination")}
            </label>
            <div className="relative">
              <Compass className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#C77B55]" />
              <input
                type="text"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                placeholder="e.g. Kyoto, Japan or Goa"
                required
                className="w-full rounded-xl border border-[#E8DCC8] bg-white py-2.5 pl-10 pr-3 text-sm text-[#513A2E] placeholder-[#A88B73]/70 focus:border-[#C77B55] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
                {t("planner.departure")}
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCC8] bg-white px-3 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
                {t("planner.returnDate")}
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCC8] bg-white px-3 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("planner.travellers")}
            </label>
            <div className="relative">
              <Users className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#A88B73]" />
              <input
                type="number"
                min="1"
                value={travelers}
                onChange={(e) => setTravelers(e.target.value)}
                className="w-full rounded-xl border border-[#E8DCC8] bg-white py-2.5 pl-10 pr-3 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("planner.budgetLabel", { currency })}
            </label>
            <div className="relative">
              <IndianRupee className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#A88B73]" />
              <input
                type="number"
                min="0"
                step="500"
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(e.target.value)}
                placeholder="150000"
                className="w-full rounded-xl border border-[#E8DCC8] bg-white py-2.5 pl-10 pr-3 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("planner.extraPrefs")}
            </label>
            <input
              type="text"
              value={preferences}
              onChange={(e) => setPreferences(e.target.value)}
              placeholder="e.g. boutique hotels, vegetarian food"
              className="w-full rounded-xl border border-[#E8DCC8] bg-white px-3.5 py-2.5 text-sm text-[#513A2E] placeholder-[#A88B73]/70 focus:border-[#C77B55] focus:outline-none"
            />
          </div>
        </div>

        {/* Travel Style Chips */}
        <div className="mt-6">
          <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
            {t("planner.travelStyle")}
          </label>
          <div className="flex flex-wrap gap-2">
            {TRAVEL_STYLES.map((style) => {
              const active = travelStyle === style;
              return (
                <button
                  key={style}
                  type="button"
                  onClick={() => setTravelStyle(style)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#C77B55] text-white shadow-sm"
                      : "border border-[#E8DCC8] bg-white text-[#513A2E] hover:bg-[#E8DCC8]/40"
                  }`}
                >
                  {style}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
            {t("planner.notes")}
          </label>
          <textarea
            rows="2"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Tell us anything else—dietary needs, pace, must-see landmarks..."
            className="w-full rounded-xl border border-[#E8DCC8] bg-white px-4 py-2.5 text-sm text-[#513A2E] placeholder-[#A88B73]/70 focus:border-[#C77B55] focus:outline-none"
          />
        </div>

        {error && (
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <div className="mt-6 flex items-center justify-end">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2.5 rounded-xl bg-[#C77B55] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#C77B55]/25 transition hover:bg-[#b56a45] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {t("planner.loading")}
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                {t("planner.cta")}
              </>
            )}
          </button>
        </div>
      </form>

      {/* AI Travel Results Dashboard */}
      {(latestReply || Object.keys(agentOutputs).length > 0) && (
        <section className="rounded-3xl border border-[#E8DCC8] bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#E8DCC8] pb-4">
            <div>
              <h2 className="font-editorial text-2xl font-bold text-[#513A2E]">
                {t("planner.resultsTitle")}
              </h2>
              <p className="text-xs text-[#A88B73]">{t("planner.resultsSubtitle")}</p>
            </div>
          </div>

          <div className="mb-5 flex flex-wrap gap-2">
            {resultSections.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition ${
                    active
                      ? "bg-[#513A2E] text-white"
                      : "border border-[#E8DCC8] bg-[#F8F3EA] text-[#513A2E] hover:bg-[#E8DCC8]"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-[#E8DCC8] bg-[#FCFAF6] p-6 text-sm leading-relaxed text-[#513A2E] whitespace-pre-wrap">
            {activeTab === "overview"
              ? latestReply || "No overview generated yet."
              : agentOutputs[activeTab]?.summary || "No details available for this section."}
          </div>
        </section>
      )}
    </div>
  );
}
