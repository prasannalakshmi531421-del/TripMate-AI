import { ArrowRight, Calendar, Compass, DollarSign, Hotel, Plane, Sparkles } from "lucide-react";

const AGENTS = [
  {
    name: "Flights Agent",
    desc: "Queries AviationStack live schedules and web routes to recommend optimal flights.",
    icon: Plane,
    color: "from-sky-500/20 to-blue-500/10 text-sky-400 border-sky-500/20",
  },
  {
    name: "Hotels Agent",
    desc: "Researches neighborhoods and accommodation tiers tailored to your budget.",
    icon: Hotel,
    color: "from-violet-500/20 to-purple-500/10 text-violet-400 border-violet-500/20",
  },
  {
    name: "Itinerary Agent",
    desc: "Designs paced day-by-day plans grouping nearby attractions to save transit time.",
    icon: Calendar,
    color: "from-emerald-500/20 to-teal-500/10 text-emerald-400 border-emerald-500/20",
  },
  {
    name: "Budget Agent",
    desc: "Computes itemized USD cost estimates across flights, stays, dining, and activities.",
    icon: DollarSign,
    color: "from-amber-500/20 to-orange-500/10 text-amber-400 border-amber-500/20",
  },
  {
    name: "Recommendations Agent",
    desc: "Curates local dishes, hidden gems, cultural etiquette, and packing tips.",
    icon: Compass,
    color: "from-rose-500/20 to-pink-500/10 text-rose-400 border-rose-500/20",
  },
];

export default function LandingPage({ onStartPlanning, onViewHistory }) {
  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl">
        <div className="mx-auto h-96 w-[44rem] bg-gradient-to-tr from-sky-500/30 via-cyan-400/20 to-indigo-500/30 opacity-40" />
      </div>

      <section className="mx-auto max-w-7xl px-4 pb-16 pt-16 sm:px-6 sm:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-sky-300">
            <Sparkles className="h-3.5 w-3.5" />
            Powered by LangGraph, Groq LLM, AviationStack & Tavily
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-6xl">
            Plan Smarter Trips with{" "}
            <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-indigo-400 bg-clip-text text-transparent">
              Multi-Agent AI
            </span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-300">
            TripMate AI coordinates five specialized travel agents—for flights, hotels,
            itineraries, budgets, and local gems—into one cohesive, personalized travel plan
            persisted with PostgreSQL thread checkpointing.
          </p>
          <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={onStartPlanning}
              className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-sky-500/25 transition hover:bg-sky-400"
            >
              Start Planning Your Trip
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              onClick={onViewHistory}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/70 px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
            >
              Restore Saved Trips
            </button>
          </div>
        </div>

        <div className="mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {AGENTS.map(({ name, desc, icon: Icon, color }) => (
            <div
              key={name}
              className={`rounded-2xl border bg-gradient-to-b p-6 transition hover:-translate-y-0.5 ${color}`}
            >
              <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950/60">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-lg font-semibold text-white">{name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
