import { useState } from "react";
import { Bell, Briefcase, ChevronDown, Globe, Menu, Settings, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import ThemeToggle from "./ThemeToggle";

const LANGS = [
  { code: "en", label: "English" },
  { code: "te", label: "తెలుగు" },
  { code: "hi", label: "हिन्दी" },
];

export default function TopBar({
  onOpenMobileMenu,
  profile,
  onChangeLanguage,
  onNavigate,
  notifications,
  onMarkAllRead,
  themePreference,
  onThemeChange,
}) {
  const { t, i18n } = useTranslation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const today = new Date().toLocaleDateString(i18n.language === "te" ? "te-IN" : i18n.language === "hi" ? "hi-IN" : "en-IN", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#E8DCC8] bg-[#FCFAF6]/90 px-4 py-3.5 backdrop-blur-md sm:px-8">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="rounded-xl border border-[#E8DCC8] bg-white p-2 text-[#513A2E] hover:bg-[#F8F3EA] lg:hidden"
          aria-label="Open menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div>
          <h2 className="font-editorial text-lg font-bold text-[#513A2E] sm:text-xl">
            {t("topbar.welcome", { name: profile.full_name || "Explorer" })}
          </h2>
          <p className="text-xs font-medium text-[#A88B73]">{today}</p>
        </div>
      </div>

      <div className="relative flex items-center gap-3">
        <div className="hidden xl:block">
          <ThemeToggle preference={themePreference} onChange={onThemeChange} compact />
        </div>
        {/* Notifications Button & Popover */}
        <div className="relative">
          <button
            onClick={() => {
              setNotifOpen(!notifOpen);
              setProfileOpen(false);
            }}
            className="relative rounded-full border border-[#E8DCC8] bg-white p-2.5 text-[#513A2E] transition hover:bg-[#F8F3EA]"
            title={t("topbar.notifications")}
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-[#C77B55]" />
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-72 rounded-2xl border border-[#E8DCC8] bg-white p-4 shadow-xl">
              <div className="mb-3 flex items-center justify-between border-b border-[#E8DCC8] pb-2">
                <span className="text-xs font-bold uppercase tracking-wider text-[#513A2E]">
                  {t("topbar.notifications")}
                </span>
                {unreadCount > 0 && (
                  <button
                    onClick={onMarkAllRead}
                    className="text-[11px] font-semibold text-[#C77B55] hover:underline"
                  >
                    {t("topbar.markAllRead")}
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="py-4 text-center text-xs text-[#A88B73]">
                  {t("topbar.noNotifications")}
                </p>
              ) : (
                <div className="space-y-2">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`rounded-xl p-2.5 text-xs ${
                        n.read ? "bg-[#FCFAF6] text-[#A88B73]" : "bg-[#F8F3EA] font-medium text-[#513A2E]"
                      }`}
                    >
                      {n.text}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative">
          <button
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-full border border-[#E8DCC8] bg-white py-1.5 pl-2 pr-3 transition hover:bg-[#F8F3EA]"
          >
            {profile.avatar_data ? (
              <img
                src={profile.avatar_data}
                alt={profile.full_name}
                className="h-7 w-7 rounded-full object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#E8DCC8] text-[#513A2E]">
                <User className="h-4 w-4" />
              </div>
            )}
            <span className="hidden text-xs font-semibold text-[#513A2E] sm:inline">
              {profile.full_name || "Explorer"}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-[#A88B73]" />
          </button>

          {profileOpen && (
            <div className="absolute right-0 mt-2 w-60 rounded-2xl border border-[#E8DCC8] bg-white p-3 shadow-xl">
              <div className="border-b border-[#E8DCC8] px-2 pb-2.5">
                <p className="text-xs font-bold text-[#513A2E]">{profile.full_name || "Explorer"}</p>
                <p className="truncate text-[11px] text-[#A88B73]">
                  {profile.email || profile.country || "India"}
                </p>
              </div>

              <div className="my-2.5 px-2">
                <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold text-[#A88B73]">
                  <Globe className="h-3.5 w-3.5" />
                  {t("topbar.quickLanguage")}
                </div>
                <div className="grid grid-cols-3 gap-1">
                  {LANGS.map((l) => (
                    <button
                      key={l.code}
                      onClick={() => onChangeLanguage(l.code)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-semibold transition ${
                        i18n.language === l.code
                          ? "bg-[#C77B55] text-white"
                          : "bg-[#F8F3EA] text-[#513A2E] hover:bg-[#E8DCC8]"
                      }`}
                    >
                      {l.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1 border-t border-[#E8DCC8] pt-2">
                <button
                  onClick={() => {
                    onNavigate("settings");
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#513A2E] hover:bg-[#F8F3EA]"
                >
                  <Settings className="h-3.5 w-3.5 text-[#A88B73]" />
                  {t("topbar.editProfile")}
                </button>
                <button
                  onClick={() => {
                    onNavigate("trips");
                    setProfileOpen(false);
                  }}
                  className="flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-xs font-semibold text-[#513A2E] hover:bg-[#F8F3EA]"
                >
                  <Briefcase className="h-3.5 w-3.5 text-[#A88B73]" />
                  {t("topbar.myTrips")}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
