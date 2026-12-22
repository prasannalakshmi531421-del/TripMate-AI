import { useEffect, useState } from "react";
import { IndianRupee, PieChart, RefreshCw, Wallet } from "lucide-react";
import { useTranslation } from "react-i18next";
import { getExchangeRate } from "../api";
import { formatCurrency } from "../utils/currency";

const DEFAULT_CATEGORIES = [
  { name: "Flights", pct: 35, sampleInr: 52500, color: "bg-[#C77B55]" },
  { name: "Accommodation", pct: 30, sampleInr: 45000, color: "bg-[#513A2E]" },
  { name: "Food & Dining", pct: 18, sampleInr: 27000, color: "bg-[#A88B73]" },
  { name: "Local Transport", pct: 7, sampleInr: 10500, color: "bg-amber-600" },
  { name: "Activities & Buffer", pct: 10, sampleInr: 15000, color: "bg-emerald-700" },
];

export default function BudgetPage({ agentOutputs, onPlanTrip, currency = "INR" }) {
  const { t } = useTranslation();
  const budgetSummary = agentOutputs?.budget?.summary;
  const [rateInfo, setRateInfo] = useState(null);

  useEffect(() => {
    getExchangeRate("USD", currency)
      .then(setRateInfo)
      .catch(() => setRateInfo(null));
  }, [currency]);

  return (
    <div className="space-y-8 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-[#513A2E]">
            {t("budget.title")}
          </h1>
          <p className="mt-1 text-sm text-[#A88B73]">
            {t("budget.subtitle", { currency })}
          </p>
        </div>

        {rateInfo && rateInfo.rate && (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#E8DCC8] bg-white px-4 py-1.5 text-xs font-semibold text-[#513A2E]">
            <RefreshCw className="h-3.5 w-3.5 text-[#C77B55]" />
            <span>
              {t("budget.exchangeRate")}: 1 {rateInfo.from_currency} ={" "}
              {formatCurrency(rateInfo.rate, currency)} ({rateInfo.is_live ? "Live" : "Fallback"})
            </span>
          </div>
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-[#E8DCC8] bg-white p-6 shadow-sm lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <PieChart className="h-5 w-5 text-[#C77B55]" />
            <h2 className="font-editorial text-xl font-bold text-[#513A2E]">
              {t("budget.allocation")}
            </h2>
          </div>
          <div className="space-y-4">
            {DEFAULT_CATEGORIES.map((cat) => (
              <div key={cat.name}>
                <div className="mb-1 flex justify-between text-xs font-semibold text-[#513A2E]">
                  <span>{cat.name}</span>
                  <span>
                    {cat.pct}% ({formatCurrency(cat.sampleInr, "INR")})
                  </span>
                </div>
                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#F8F3EA]">
                  <div
                    className={`h-full rounded-full ${cat.color}`}
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-3xl border border-[#E8DCC8] bg-[#FCFAF6] p-6 shadow-sm lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <Wallet className="h-5 w-5 text-[#C77B55]" />
            <h2 className="font-editorial text-xl font-bold text-[#513A2E]">
              {t("budget.aiBreakdown")}
            </h2>
          </div>

          {budgetSummary ? (
            <div className="rounded-2xl border border-[#E8DCC8] bg-white p-5 text-sm leading-relaxed text-[#513A2E] whitespace-pre-wrap">
              {budgetSummary}
            </div>
          ) : (
            <div className="py-12 text-center">
              <IndianRupee className="mx-auto mb-2 h-9 w-9 text-[#A88B73]" />
              <p className="text-sm font-semibold text-[#513A2E]">{t("budget.emptyTitle")}</p>
              <p className="mt-1 text-xs text-[#A88B73]">{t("budget.emptyHint")}</p>
              <button
                onClick={onPlanTrip}
                className="mt-4 rounded-xl bg-[#C77B55] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#b56a45]"
              >
                {t("budget.planTrip")}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
