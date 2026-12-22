import { useState } from "react";
import { Calendar, MapPin, Search, Sparkles } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DESTINATIONS } from "../data/destinations";

export default function ExplorePage({ onPlanDestination }) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");

  const filtered = DESTINATIONS.filter(
    (d) =>
      d.name.toLowerCase().includes(query.toLowerCase()) ||
      d.country.toLowerCase().includes(query.toLowerCase()) ||
      d.tag.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="space-y-8 px-4 py-6 sm:px-8 sm:py-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-editorial text-3xl font-bold text-[#513A2E]">
            {t("explore.title")}
          </h1>
          <p className="mt-1 text-sm text-[#A88B73]">{t("explore.subtitle")}</p>
        </div>

        <div className="relative w-full sm:w-80">
          <Search className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#A88B73]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("explore.searchPlaceholder")}
            className="w-full rounded-xl border border-[#E8DCC8] bg-white py-2.5 pl-10 pr-4 text-sm text-[#513A2E] placeholder-[#A88B73] focus:border-[#C77B55] focus:outline-none"
          />
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((dest) => (
          <article
            key={dest.id}
            className="group flex flex-col overflow-hidden rounded-3xl border border-[#E8DCC8] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
          >
            <div className="relative h-56 overflow-hidden">
              <img
                src={dest.image}
                alt={dest.name}
                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
              />
              <span className="absolute left-4 top-4 rounded-full bg-[#F8F3EA]/95 px-3 py-1 text-xs font-semibold text-[#513A2E]">
                {dest.tag}
              </span>
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C77B55]">
                  <MapPin className="h-3.5 w-3.5" />
                  {dest.country}
                </div>
                <h3 className="font-editorial mt-1 text-2xl font-bold text-[#513A2E]">
                  {dest.name}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#513A2E]/80">
                  {dest.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {dest.highlights.map((h) => (
                    <span
                      key={h}
                      className="rounded-lg bg-[#F8F3EA] px-2.5 py-1 text-[11px] font-medium text-[#513A2E]"
                    >
                      {h}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#E8DCC8] pt-4">
                <span className="inline-flex items-center gap-1.5 text-xs text-[#A88B73]">
                  <Calendar className="h-3.5 w-3.5" />
                  {t("explore.bestTime")}: {dest.bestTime}
                </span>
                <button
                  onClick={() => onPlanDestination(dest)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#C77B55] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#b56a45]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {t("explore.planTrip")}
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
