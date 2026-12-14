import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "../services/supabase";

const ThemeContext = createContext(null);

const STORAGE_KEY = "eljay-portfolio-theme";
const SETTINGS_KEY = "portfolio_appearance";

export const THEMES = [
  {
    id: "obsidian",
    name: "Obsidian",
    description: "Minimal, sophisticated, and timeless.",
    colors: ["#09090B", "#18181B", "#F4F4F5", "#A1A1AA"],
  },
  {
    id: "japanese-retro",
    name: "Japanese Retro",
    description: "Warm, nostalgic, and editorial.",
    colors: ["#F1E5CE", "#292D38", "#C94C38", "#D6A64B"],
  },
  {
    id: "neo-tokyo",
    name: "Neo Tokyo",
    description: "Futuristic, vibrant, and experimental.",
    colors: ["#0B1020", "#FF3D81", "#35E0D0", "#A78BFA"],
  },
  {
    id: "swiss-editorial",
    name: "Swiss Editorial",
    description: "Clean, structured, and typography-focused.",
    colors: ["#F5F5F0", "#171717", "#D92D20", "#B8B8B0"],
  },
  {
    id: "evergreen",
    name: "Evergreen",
    description: "Natural, calm, and grounded.",
    colors: ["#101C18", "#E8E5D8", "#A6B88A", "#D1A56B"],
  },
];

function normalizeTheme(value) {
  if (THEMES.some((theme) => theme.id === value)) {
    return value;
  }

  // Compatibility with the old Settings page values.
  if (value === "light") return "swiss-editorial";

  return "obsidian";
}

export function ThemeProvider({ children }) {
  const [theme, setThemeState] = useState("obsidian");
  const [defaultTheme, setDefaultTheme] = useState("obsidian");
  const [hasVisitorPreference, setHasVisitorPreference] = useState(false);
  const [themeLoading, setThemeLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function initializeTheme() {
      let savedTheme = null;

      try {
        savedTheme = localStorage.getItem(STORAGE_KEY);
      } catch {
        // Continue with the admin default if browser storage is unavailable.
      }

      if (savedTheme && THEMES.some((item) => item.id === savedTheme)) {
        if (active) {
          setThemeState(savedTheme);
          setHasVisitorPreference(true);
        }
      }

      const { data, error } = await supabase
        .from("site_settings")
        .select("setting_value")
        .eq("setting_key", SETTINGS_KEY)
        .maybeSingle();

      let adminTheme = "obsidian";

      if (!error && data?.setting_value) {
        adminTheme = normalizeTheme(data.setting_value.theme);
      }

      if (!active) return;

      setDefaultTheme(adminTheme);

      // Only use the admin default when the visitor has no saved choice.
      if (!savedTheme || !THEMES.some((item) => item.id === savedTheme)) {
        setThemeState(adminTheme);
        setHasVisitorPreference(false);
      }

      setThemeLoading(false);
    }

    initializeTheme();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.style.colorScheme =
      theme === "japanese-retro" || theme === "swiss-editorial"
        ? "light"
        : "dark";
  }, [theme]);

  function setTheme(nextTheme) {
    if (!THEMES.some((item) => item.id === nextTheme)) return;

    setThemeState(nextTheme);
    setHasVisitorPreference(true);

    try {
      localStorage.setItem(STORAGE_KEY, nextTheme);
    } catch {
      // Theme still works for the current session.
    }
  }

  function resetTheme() {
    setThemeState(defaultTheme);
    setHasVisitorPreference(false);

    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Theme still resets for the current session.
    }
  }

  const value = {
    theme,
    defaultTheme,
    themes: THEMES,
    setTheme,
    resetTheme,
    hasVisitorPreference,
    themeLoading,
  };

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);

  if (!context) {
    throw new Error("useTheme must be used inside ThemeProvider.");
  }

  return context;
}
