import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { checkHealth, getProfile, listThreads, updateProfile } from "./api";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import AssistantPage from "./pages/AssistantPage";
import BudgetPage from "./pages/BudgetPage";
import DashboardPage from "./pages/DashboardPage";
import ExplorePage from "./pages/ExplorePage";
import MyTripsPage from "./pages/MyTripsPage";
import PlannerPage from "./pages/PlannerPage";
import SettingsPage from "./pages/SettingsPage";
import SplashScreen from "./components/SplashScreen";
import ThemeToggle from "./components/ThemeToggle";

const DEFAULT_PROFILE = {
  full_name: "Explorer",
  email: "",
  avatar_data: "",
  phone: "",
  country: "India",
  preferred_language: "en",
  preferred_currency: "INR",
  travel_interests: "Cultural exploration, Food & culinary",
  default_budget: 150000,
  notifications_enabled: true,
  compact_mode: false,
};

export default function App() {
  const { i18n } = useTranslation();
  const [showSplash, setShowSplash] = useState(true);
  const [themePreference, setThemePreference] = useState(() =>
    localStorage.getItem("tripmate_theme") || "system"
  );
  const [resolvedTheme, setResolvedTheme] = useState("light");
  const [activePage, setActivePage] = useState("dashboard");
  const [apiOnline, setApiOnline] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [prefillDestination, setPrefillDestination] = useState("");
  const [restoredTrip, setRestoredTrip] = useState(null);

  const [profile, setProfile] = useState(() => {
    try {
      const cached = localStorage.getItem("tripmate_profile");
      return cached ? { ...DEFAULT_PROFILE, ...JSON.parse(cached) } : DEFAULT_PROFILE;
    } catch {
      return DEFAULT_PROFILE;
    }
  });

  const [notifications, setNotifications] = useState([
    { id: 1, text: "Welcome to TripMate AI! INR (₹) is set as your default currency.", read: false },
    { id: 2, text: "5 specialized AI agents are ready to plan your next trip.", read: false },
  ]);

  const [threadId, setThreadId] = useState("");
  const [messages, setMessages] = useState([]);
  const [agentOutputs, setAgentOutputs] = useState({});
  const [latestReply, setLatestReply] = useState("");
  const [recentTrips, setRecentTrips] = useState([]);

  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const resolve = () => {
      const resolved =
        themePreference === "system" ? (media.matches ? "dark" : "light") : themePreference;
      setResolvedTheme(resolved);
      document.documentElement.classList.toggle("dark", resolved === "dark");
      document.documentElement.style.colorScheme = resolved;
    };
    resolve();
    media.addEventListener("change", resolve);
    localStorage.setItem("tripmate_theme", themePreference);
    return () => media.removeEventListener("change", resolve);
  }, [themePreference]);

  useEffect(() => {
    getProfile()
      .then((serverProfile) => {
        setProfile(serverProfile);
        localStorage.setItem("tripmate_profile", JSON.stringify(serverProfile));
        if (serverProfile.preferred_language) {
          i18n.changeLanguage(serverProfile.preferred_language);
          localStorage.setItem("tripmate_lang", serverProfile.preferred_language);
        }
      })
      .catch(() => {});
  }, [i18n]);

  useEffect(() => {
    const ping = async () => {
      try {
        await checkHealth();
        setApiOnline(true);
        const threads = await listThreads().catch(() => []);
        setRecentTrips(threads);
      } catch {
        setApiOnline(false);
      }
    };
    ping();
    const timer = setInterval(ping, 15000);
    return () => clearInterval(timer);
  }, []);

  const handleChangeLanguage = async (lang) => {
    await i18n.changeLanguage(lang);
    localStorage.setItem("tripmate_lang", lang);
    const updated = { ...profile, preferred_language: lang };
    setProfile(updated);
    localStorage.setItem("tripmate_profile", JSON.stringify(updated));
    updateProfile(updated).catch(() => {});
  };

  const handleSaveProfile = async (newProfile) => {
    setProfile(newProfile);
    localStorage.setItem("tripmate_profile", JSON.stringify(newProfile));
    if (newProfile.preferred_language) {
      await i18n.changeLanguage(newProfile.preferred_language);
      localStorage.setItem("tripmate_lang", newProfile.preferred_language);
    }
    try {
      const saved = await updateProfile(newProfile);
      setProfile(saved);
      localStorage.setItem("tripmate_profile", JSON.stringify(saved));
    } catch {
      // Kept in localStorage if backend is offline
    }
  };

  const handleSelectDestination = (dest) => {
    setPrefillDestination(`${dest.name}, ${dest.country}`);
    setActivePage("planner");
  };

  const handleThemeChange = (preference) => {
    setThemePreference(preference);
  };

  const handleRestoreThread = (data, tripMeta = null) => {
    setThreadId(data.thread_id);
    const msgs = data.messages || [];
    setMessages(msgs);
    setAgentOutputs(data.agent_outputs || {});
    const lastAi = [...msgs].reverse().find((m) => m.role !== "human");
    setLatestReply(lastAi ? lastAi.content : "");
    if (tripMeta) {
      setRestoredTrip({ ...tripMeta, _restoredAt: Date.now() });
    }
    setActivePage("planner");
  };

  return (
    <>
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      <div className="flex min-h-screen bg-[#F8F3EA] text-[#513A2E]">
      <Sidebar
        activePage={activePage}
        onNavigate={setActivePage}
        apiOnline={apiOnline}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          onOpenMobileMenu={() => setMobileOpen(true)}
          profile={profile}
          onChangeLanguage={handleChangeLanguage}
          themePreference={themePreference}
          onThemeChange={handleThemeChange}
          onNavigate={setActivePage}
          notifications={notifications}
          onMarkAllRead={() =>
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
          }
        />

        <main className="flex-1 overflow-y-auto">
          {activePage === "dashboard" && (
            <DashboardPage
              onPlanTrip={() => setActivePage("planner")}
              onSelectDestination={handleSelectDestination}
              recentTrips={recentTrips}
              onOpenTrips={() => setActivePage("trips")}
            />
          )}

          {activePage === "planner" && (
            <PlannerPage
              prefillDestination={prefillDestination}
              restoredTrip={restoredTrip}
              threadId={threadId}
              setThreadId={setThreadId}
              setMessages={setMessages}
              agentOutputs={agentOutputs}
              setAgentOutputs={setAgentOutputs}
              latestReply={latestReply}
              setLatestReply={setLatestReply}
              currency={profile.preferred_currency || "INR"}
              defaultBudget={profile.default_budget || 150000}
            />
          )}

          {activePage === "explore" && (
            <ExplorePage onPlanDestination={handleSelectDestination} />
          )}

          {activePage === "trips" && (
            <MyTripsPage
              onRestoreThread={handleRestoreThread}
              currency={profile.preferred_currency || "INR"}
            />
          )}

          {activePage === "assistant" && (
            <AssistantPage
              threadId={threadId}
              setThreadId={setThreadId}
              messages={messages}
              setMessages={setMessages}
              setAgentOutputs={setAgentOutputs}
              setLatestReply={setLatestReply}
              preferredLanguage={profile.preferred_language || "en"}
              preferredCurrency={profile.preferred_currency || "INR"}
            />
          )}

          {activePage === "budget" && (
            <BudgetPage
              agentOutputs={agentOutputs}
              onPlanTrip={() => setActivePage("planner")}
              currency={profile.preferred_currency || "INR"}
            />
          )}

          {activePage === "settings" && (
            <SettingsPage
              profile={profile}
              onSaveProfile={handleSaveProfile}
              onChangeLanguage={handleChangeLanguage}
              apiOnline={apiOnline}
              themeControl={
                <ThemeToggle
                  preference={themePreference}
                  onChange={handleThemeChange}
                  compact
                />
              }
              themePreference={themePreference}
              onThemeChange={handleThemeChange}
              resolvedTheme={resolvedTheme}
            />
          )}
        </main>
      </div>
      </div>
    </>
  );
}
