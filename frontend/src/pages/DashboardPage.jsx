import { ArrowRight, Calendar, Compass, MapPin, Sparkles, TrendingUp } from "lucide-react";
import { useTranslation } from "react-i18next";
import { DESTINATIONS, HERO_IMAGE } from "../data/destinations";

export default function DashboardPage({
  onPlanTrip,
  onSelectDestination,
  recentTrips = [],
  onOpenTrips,
}) {
  const { t } = useTranslation();
  const popular = DESTINATIONS.slice(0, 3);
  const trending = DESTINATIONS.slice(3, 6);

  return (
    <div className="space-y-10 px-4 py-6 sm:px-8 sm:py-8">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl shadow-xl shadow-[#513A2E]/10">
        <img
          src={HERO_IMAGE}
          alt="Scenic mountain lake travel destination"
          className="h-[380px] w-full object-cover sm:h-[430px]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#513A2E]/90 via-[#513A2E]/60 to-transparent" />
        <div className="absolute inset-0 flex flex-col justify-center px-6 sm:px-12">
          <span className="mb-3 inline-flex w-fit items-center gap-2 rounded-full bg-white/20 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-white backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#F8F3EA]" />
            {t("dashboard.badge")}
          </span>
          <h1 className="font-editorial max-w-xl text-3xl font-bold leading-tight text-white sm:text-5xl">
            {t("dashboard.heroTitle")}
          </h1>
          <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#F8F3EA]/90 sm:text-base">
            {t("dashboard.heroSubtitle")}
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              onClick={onPlanTrip}
              className="inline-flex items-center gap-2 rounded-xl bg-[#C77B55] px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#C77B55]/30 transition hover:bg-[#b56a45]"
            >
              {t("dashboard.planMyTrip")}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onOpenTrips}
              className="inline-flex items-center gap-2 rounded-xl bg-white/15 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/25"
            >
              {t("dashboard.viewMyTrips")}
            </button>
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-bold text-[#513A2E]">
              {t("dashboard.popularDestinations")}
            </h2>
            <p className="text-sm text-[#A88B73]">{t("dashboard.popularSubtitle")}</p>
          </div>
          <button
            onClick={onPlanTrip}
            className="text-sm font-semibold text-[#C77B55] hover:underline"
          >
            {t("dashboard.customPlan")}
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((dest) => (
            <div
              key={dest.id}
              onClick={() => onSelectDestination(dest)}
              className="group relative cursor-pointer overflow-hidden rounded-2xl bg-white shadow-md shadow-[#513A2E]/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-64 overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#513A2E]/90 via-[#513A2E]/20 to-transparent" />
                <span className="absolute left-4 top-4 rounded-full bg-[#F8F3EA]/90 px-3 py-1 text-xs font-semibold text-[#513A2E]">
                  {dest.tag}
                </span>
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="flex items-center gap-1.5 text-xs text-[#E8DCC8]">
                    <MapPin className="h-3.5 w-3.5" />
                    {dest.country}
                  </div>
                  <h3 className="font-editorial mt-0.5 text-2xl font-bold">{dest.name}</h3>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trending & Recently Planned */}
      <section className="grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div className="mb-4 flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-[#C77B55]" />
            <h2 className="font-editorial text-2xl font-bold text-[#513A2E]">
              {t("dashboard.trendingLocations")}
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {trending.map((dest) => (
              <div
                key={dest.id}
                onClick={() => onSelectDestination(dest)}
                className="group cursor-pointer overflow-hidden rounded-2xl border border-[#E8DCC8] bg-white p-3 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="h-32 w-full rounded-xl object-cover"
                />
                <h3 className="font-editorial mt-3 text-lg font-bold text-[#513A2E]">
                  {dest.name}
                </h3>
                <p className="text-xs text-[#A88B73]">{dest.country}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="mb-4 flex items-center gap-2">
            <Calendar className="h-5 w-5 text-[#C77B55]" />
            <h2 className="font-editorial text-2xl font-bold text-[#513A2E]">
              {t("dashboard.recentTrips")}
            </h2>
          </div>
          <div className="rounded-2xl border border-[#E8DCC8] bg-[#FCFAF6] p-5">
            {recentTrips.length === 0 ? (
              <div className="py-6 text-center">
                <Compass className="mx-auto mb-2 h-8 w-8 text-[#A88B73]" />
                <p className="text-sm font-medium text-[#513A2E]">{t("dashboard.noTripsYet")}</p>
                <p className="mt-1 text-xs text-[#A88B73]">{t("dashboard.noTripsHint")}</p>
                <button
                  onClick={onPlanTrip}
                  className="mt-4 rounded-xl bg-[#C77B55] px-4 py-2 text-xs font-semibold text-white hover:bg-[#b56a45]"
                >
                  {t("dashboard.createFirstTrip")}
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {recentTrips.slice(0, 3).map((trip) => (
                  <div
                    key={trip.thread_id}
                    onClick={onOpenTrips}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-[#E8DCC8] bg-white p-3.5 transition hover:border-[#C77B55]"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#513A2E]">{trip.title}</p>
                      <p className="text-xs text-[#A88B73]">
                        {trip.start_date || "Flexible dates"}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#F8F3EA] px-3 py-1 text-xs font-semibold text-[#C77B55]">
                      {t("dashboard.view")}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
