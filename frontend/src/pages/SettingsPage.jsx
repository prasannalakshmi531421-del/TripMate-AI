import { useEffect, useState } from "react";
import { CheckCircle2, Info, Upload, User } from "lucide-react";
import { useTranslation } from "react-i18next";
import ThemeToggle from "../components/ThemeToggle";

export default function SettingsPage({
  profile,
  onSaveProfile,
  onChangeLanguage,
  apiOnline,
  themePreference,
  onThemeChange,
}) {
  const { t, i18n } = useTranslation();
  const [draft, setDraft] = useState(profile);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setDraft(profile);
  }, [profile]);

  const handlePhotoUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setDraft((prev) => ({ ...prev, avatar_data: String(reader.result || "") }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      await onSaveProfile(draft);
      setSavedMsg(t("settings.savedSuccess"));
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setDraft(profile);
    setSavedMsg("");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-6 sm:px-8 sm:py-8">
      <div>
        <h1 className="font-editorial text-3xl font-bold text-[#513A2E]">{t("settings.title")}</h1>
        <p className="mt-1 text-sm text-[#A88B73]">{t("settings.subtitle")}</p>
      </div>

      <form
        onSubmit={handleSave}
        className="space-y-6 rounded-3xl border border-[#E8DCC8] bg-white p-6 shadow-sm sm:p-8"
      >
        <section className="space-y-3 border-b border-theme pb-6">
          <div>
            <h2 className="font-editorial text-xl font-bold text-theme">Appearance</h2>
            <p className="mt-1 text-xs text-theme-muted">
              Choose Light, Dark, or follow your device appearance.
            </p>
          </div>
          <ThemeToggle preference={themePreference} onChange={onThemeChange} />
        </section>
        <div className="flex flex-wrap items-center gap-5 border-b border-[#E8DCC8] pb-6">
          {draft.avatar_data ? (
            <img
              src={draft.avatar_data}
              alt={draft.full_name}
              className="h-20 w-20 rounded-full border-2 border-[#E8DCC8] object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#F8F3EA] text-[#C77B55]">
              <User className="h-9 w-9" />
            </div>
          )}
          <div>
            <h2 className="font-editorial text-xl font-bold text-[#513A2E]">
              {t("settings.profileSection")}
            </h2>
            <label className="mt-2 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2 text-xs font-semibold text-[#513A2E] hover:bg-[#F8F3EA]">
              <Upload className="h-3.5 w-3.5 text-[#C77B55]" />
              {t("settings.uploadPhoto")}
              <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
            </label>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.fullName")}
            </label>
            <input
              type="text"
              value={draft.full_name}
              onChange={(e) => setDraft({ ...draft, full_name: e.target.value })}
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.email")}
            </label>
            <input
              type="email"
              value={draft.email}
              onChange={(e) => setDraft({ ...draft, email: e.target.value })}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.phone")}
            </label>
            <input
              type="tel"
              value={draft.phone}
              onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
              placeholder="+91 98765 43210"
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.country")}
            </label>
            <input
              type="text"
              value={draft.country}
              onChange={(e) => setDraft({ ...draft, country: e.target.value })}
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.languageSection")}
            </label>
            <select
              value={i18n.language}
              onChange={(e) => {
                const lang = e.target.value;
                setDraft({ ...draft, preferred_language: lang });
                onChangeLanguage(lang);
              }}
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            >
              <option value="en">English</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="hi">हिन्दी (Hindi)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.currencySection")}
            </label>
            <select
              value={draft.preferred_currency}
              onChange={(e) => setDraft({ ...draft, preferred_currency: e.target.value })}
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            >
              <option value="INR">Indian Rupee (INR - ₹)</option>
              <option value="USD">US Dollar (USD - $)</option>
              <option value="EUR">Euro (EUR - €)</option>
              <option value="GBP">British Pound (GBP - £)</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.interests")}
            </label>
            <input
              type="text"
              value={draft.travel_interests}
              onChange={(e) => setDraft({ ...draft, travel_interests: e.target.value })}
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#A88B73]">
              {t("settings.defaultBudget", { currency: draft.preferred_currency })}
            </label>
            <input
              type="number"
              min="0"
              step="1000"
              value={draft.default_budget}
              onChange={(e) => setDraft({ ...draft, default_budget: Number(e.target.value) })}
              className="w-full rounded-xl border border-[#E8DCC8] bg-[#FCFAF6] px-4 py-2.5 text-sm text-[#513A2E] focus:border-[#C77B55] focus:outline-none"
            />
          </div>
        </div>

        <label className="flex items-center gap-3 rounded-2xl border border-[#E8DCC8] bg-[#FCFAF6] p-4 text-sm font-medium text-[#513A2E]">
          <input
            type="checkbox"
            checked={draft.notifications_enabled}
            onChange={(e) => setDraft({ ...draft, notifications_enabled: e.target.checked })}
            className="h-4 w-4 accent-[#C77B55]"
          />
          {t("settings.notificationsLabel")}
        </label>

        <div className="flex items-start gap-2.5 rounded-2xl border border-[#E8DCC8] bg-[#F8F3EA] p-4 text-xs text-[#513A2E]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#C77B55]" />
          <span>{t("settings.localNotice")}</span>
        </div>

        {savedMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
            <CheckCircle2 className="h-4 w-4" />
            {savedMsg}
          </div>
        )}

        <div className="flex items-center justify-between border-t border-[#E8DCC8] pt-5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
              apiOnline ? "bg-emerald-100 text-emerald-800" : "bg-rose-100 text-rose-800"
            }`}
          >
            {apiOnline ? t("status.connected") : t("status.offline")}
          </span>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCancel}
              className="rounded-xl border border-[#E8DCC8] bg-white px-5 py-2.5 text-sm font-semibold text-[#513A2E] hover:bg-[#F8F3EA]"
            >
              {t("settings.cancel")}
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-xl bg-[#C77B55] px-6 py-2.5 text-sm font-semibold text-white shadow-md shadow-[#C77B55]/25 hover:bg-[#b56a45] disabled:opacity-60"
            >
              {saving ? "..." : t("settings.saveChanges")}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
