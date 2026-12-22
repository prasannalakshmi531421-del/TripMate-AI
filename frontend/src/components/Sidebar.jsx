import {
  Briefcase,
  Compass,
  Globe2,
  LayoutDashboard,
  MessageSquareHeart,
  PlaneTakeoff,
  Settings,
  Wallet,
  X,
} from "lucide-react";
import { useTranslation } from "react-i18next";

export default function Sidebar({ activePage, onNavigate, apiOnline, mobileOpen, setMobileOpen }) {
  const { t } = useTranslation();

  const navItems = [
    { id: "dashboard", label: t("nav.dashboard"), icon: LayoutDashboard },
    { id: "planner", label: t("nav.planner"), icon: PlaneTakeoff },
    { id: "explore", label: t("nav.explore"), icon: Globe2 },
    { id: "trips", label: t("nav.trips"), icon: Briefcase },
    { id: "assistant", label: t("nav.assistant"), icon: MessageSquareHeart },
    { id: "budget", label: t("nav.budget"), icon: Wallet },
    { id: "settings", label: t("nav.settings"), icon: Settings },
  ];

  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-[#513A2E]/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#E8DCC8] bg-[#FCFAF6] transition-transform duration-300 lg:static lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-[#E8DCC8] px-6 py-5">
          <button
            onClick={() => {
              onNavigate("dashboard");
              setMobileOpen(false);
            }}
            className="flex items-center gap-3 text-left"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C77B55] text-white shadow-md shadow-[#C77B55]/25">
              <Compass className="h-5 w-5" />
            </div>
            <div>
              <span className="font-editorial block text-lg font-bold tracking-tight text-[#513A2E]">
                TRIPMATE AI
              </span>
              <span className="block text-[11px] font-medium text-[#A88B73]">
                {t("tagline")}
              </span>
            </div>
          </button>

          <button
            onClick={() => setMobileOpen(false)}
            className="rounded-lg p-1.5 text-[#A88B73] hover:bg-[#E8DCC8]/50 lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-5">
          {navItems.map(({ id, label, icon: Icon }) => {
            const active = activePage === id;
            return (
              <button
                key={id}
                onClick={() => {
                  onNavigate(id);
                  setMobileOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                  active
                    ? "bg-[#C77B55] text-white shadow-md shadow-[#C77B55]/25"
                    : "text-[#513A2E]/80 hover:bg-[#E8DCC8]/60 hover:text-[#513A2E]"
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? "text-white" : "text-[#A88B73]"}`} />
                {label}
              </button>
            );
          })}
        </nav>

        <div className="border-t border-[#E8DCC8] p-4">
          <div className="flex items-center justify-between rounded-xl bg-[#F8F3EA] px-3.5 py-2.5">
            <span className="text-xs font-semibold text-[#513A2E]">{t("status.backendApi")}</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                apiOnline
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-rose-100 text-rose-800"
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  apiOnline ? "bg-emerald-500 animate-pulse" : "bg-rose-500"
                }`}
              />
              {apiOnline ? t("status.connected") : t("status.offline")}
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
