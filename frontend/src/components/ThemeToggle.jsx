import { Monitor, Moon, Sun } from "lucide-react";

export default function ThemeToggle({ preference, onChange, compact = false }) {
  const options = [
    { value: "light", label: "Light", icon: Sun },
    { value: "dark", label: "Dark", icon: Moon },
    { value: "system", label: "System", icon: Monitor },
  ];

  return (
    <div
      className={
        compact
          ? "inline-flex rounded-xl border border-theme bg-theme-surface p-1"
          : "grid grid-cols-3 gap-2"
      }
      aria-label="Appearance"
    >
      {options.map(({ value, label, icon: Icon }) => {
        const active = preference === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => onChange(value)}
            className={
              compact
                ? `inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold transition ${
                    active ? "bg-accent text-white" : "text-theme-muted hover:bg-theme-muted/10"
                  }`
                : `flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-semibold transition ${
                    active
                      ? "border-accent bg-accent text-white"
                      : "border-theme bg-theme-surface text-theme hover:bg-theme-muted/10"
                  }`
            }
            aria-pressed={active}
          >
            <Icon className="h-4 w-4" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
