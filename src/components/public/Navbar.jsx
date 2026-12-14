import { useEffect, useState } from "react";
import {
  Menu,
  X,
  ChevronDown,
  Check,
  Download,
  ArrowUpRight,
  Palette,
} from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

const NAV_LINKS = [
  { label: "Home", id: "home" },
  { label: "About", id: "about" },
  { label: "Projects", id: "projects" },
  { label: "Skills", id: "skills" },
  { label: "Experience", id: "experience" },
  { label: "Contact", id: "contact" },
];

export default function Navbar() {
  const {
    theme,
    setTheme,
    resetTheme,
    themes,
    defaultTheme,
    hasVisitorPreference,
  } = useTheme();

  const [activeSection, setActiveSection] = useState("home");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [themeOpen, setThemeOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(null);

  useEffect(() => {
    function handleScroll() {
      setScrolled(window.scrollY > 30);
    }

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const sections = NAV_LINKS.map((link) =>
      document.getElementById(link.id)
    ).filter(Boolean);

    if (!sections.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visibleSections[0]) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: "-25% 0px -55% 0px",
        threshold: [0, 0.15, 0.3, 0.5, 0.75],
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;

    async function fetchResume() {
      const { data, error } = await (
        await import("../../services/supabase")
      ).supabase
        .from("profiles")
        .select("resume_url")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active || error) return;

      setResumeUrl(data?.resume_url || null);
    }

    fetchResume();

    return () => {
      active = false;
    };
  }, []);

  function scrollToSection(id) {
    const section = document.getElementById(id);

    if (!section) return;

    section.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setActiveSection(id);
    setMobileOpen(false);
    setThemeOpen(false);
  }

  const selectedTheme = themes.find((item) => item.id === theme);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled ? "border-b backdrop-blur-xl" : "border-b border-transparent"
        }`}
        style={{
          backgroundColor: scrolled
            ? "color-mix(in srgb, var(--background) 88%, transparent)"
            : "transparent",
          borderColor: scrolled ? "var(--border)" : "transparent",
        }}
      >
        <div className="mx-auto flex h-[76px] max-w-[1440px] items-center justify-between px-5 sm:px-8 lg:px-12">
          {/* Brand */}
          <button
            onClick={() => scrollToSection("home")}
            className="group flex items-center gap-3"
            aria-label="Go to homepage"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-bold transition-transform group-hover:rotate-6"
              style={{
                borderColor: "var(--border)",
                backgroundColor: "var(--surface)",
                color: "var(--accent)",
              }}
            >
              E.
            </div>

            <div className="text-left">
              <p className="text-sm font-bold tracking-[0.16em]">
                ELJAY STUDIO
              </p>
              <p
                className="text-[9px] tracking-[0.18em]"
                style={{ color: "var(--muted)" }}
              >
                DIGITAL PORTFOLIO
              </p>
            </div>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-1 xl:flex">
            {NAV_LINKS.map((link) => {
              const active = activeSection === link.id;

              return (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="relative rounded-lg px-3 py-2 text-xs font-medium transition-colors"
                  style={{
                    color: active ? "var(--accent)" : "var(--muted)",
                  }}
                >
                  {link.label}

                  {active && (
                    <span
                      className="absolute inset-x-3 -bottom-1 h-[2px] rounded-full"
                      style={{ backgroundColor: "var(--accent)" }}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Desktop Actions */}
          <div className="hidden items-center gap-3 xl:flex">
            {/* Theme Switcher */}
            <div className="relative">
              <button
                onClick={() => setThemeOpen(!themeOpen)}
                className="flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition hover:opacity-75"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  backgroundColor: "var(--surface)",
                }}
              >
                <Palette size={14} />
                <span>{selectedTheme?.name || "Theme"}</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform ${
                    themeOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {themeOpen && (
                <div
                  className="absolute right-0 top-full mt-3 w-64 overflow-hidden rounded-xl border p-2 shadow-2xl"
                  style={{
                    backgroundColor: "var(--surface-elevated)",
                    borderColor: "var(--border)",
                  }}
                >
                  <p
                    className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em]"
                    style={{ color: "var(--muted)" }}
                  >
                    Choose your experience
                  </p>

                  {themes.map((item) => (
                    <button
                      key={item.id}
                      onClick={() => {
                        setTheme(item.id);
                        setThemeOpen(false);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-3 py-3 text-left transition hover:opacity-70"
                      style={{
                        backgroundColor:
                          theme === item.id
                            ? "var(--accent-soft)"
                            : "transparent",
                      }}
                    >
                      <div>
                        <p
                          className="text-xs font-semibold"
                          style={{ color: "var(--foreground)" }}
                        >
                          {item.name}
                        </p>
                        <p
                          className="mt-1 text-[10px]"
                          style={{ color: "var(--muted)" }}
                        >
                          {item.description}
                        </p>

                        <div className="mt-2 flex gap-1">
                          {item.colors.map((color) => (
                            <span
                              key={color}
                              className="h-3 w-3 rounded-full border"
                              style={{
                                backgroundColor: color,
                                borderColor: "var(--border)",
                              }}
                            />
                          ))}
                        </div>
                      </div>

                      {theme === item.id && (
                        <Check size={16} style={{ color: "var(--accent)" }} />
                      )}
                    </button>
                  ))}

                  {hasVisitorPreference && (
                    <div
                      className="mt-2 border-t pt-2"
                      style={{ borderColor: "var(--border)" }}
                    >
                      <button
                        onClick={() => {
                          resetTheme();
                          setThemeOpen(false);
                        }}
                        className="w-full rounded-lg px-3 py-2 text-left text-xs transition hover:opacity-70"
                        style={{ color: "var(--muted)" }}
                      >
                        Reset to default theme
                        <span className="block mt-1 text-[10px]">
                          Default:{" "}
                          {
                            themes.find((item) => item.id === defaultTheme)
                              ?.name
                          }
                        </span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <a
              href={resumeUrl || "#contact"}
              target={resumeUrl ? "_blank" : undefined}
              rel={resumeUrl ? "noreferrer" : undefined}
              onClick={
                !resumeUrl ? () => scrollToSection("contact") : undefined
              }
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition hover:opacity-80"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-foreground)",
              }}
            >
              {resumeUrl ? (
                <>
                  <Download size={14} />
                  Resume
                </>
              ) : (
                <>
                  Let's Talk
                  <ArrowUpRight size={14} />
                </>
              )}
            </a>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="flex h-10 w-10 items-center justify-center rounded-lg border xl:hidden"
            style={{
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div
            className="border-t px-5 py-5 xl:hidden"
            style={{
              backgroundColor: "var(--background)",
              borderColor: "var(--border)",
            }}
          >
            <nav className="flex flex-col">
              {NAV_LINKS.map((link) => (
                <button
                  key={link.id}
                  onClick={() => scrollToSection(link.id)}
                  className="flex items-center justify-between border-b py-3 text-left text-sm"
                  style={{
                    borderColor: "var(--border)",
                    color:
                      activeSection === link.id
                        ? "var(--accent)"
                        : "var(--foreground)",
                  }}
                >
                  {link.label}
                  {activeSection === link.id && <Check size={15} />}
                </button>
              ))}
            </nav>

            {/* Mobile Theme Selector */}
            <div className="mt-5">
              <p
                className="mb-3 text-[10px] font-semibold uppercase tracking-[0.18em]"
                style={{ color: "var(--muted)" }}
              >
                Choose Theme
              </p>

              <div className="grid grid-cols-2 gap-2">
                {themes.map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setTheme(item.id)}
                    className="flex items-center justify-between rounded-lg border px-3 py-3 text-left text-xs"
                    style={{
                      borderColor:
                        theme === item.id ? "var(--accent)" : "var(--border)",
                      backgroundColor:
                        theme === item.id
                          ? "var(--accent-soft)"
                          : "var(--surface)",
                      color: "var(--foreground)",
                    }}
                  >
                    {item.name}
                    {theme === item.id && <Check size={14} />}
                  </button>
                ))}
              </div>

              {hasVisitorPreference && (
                <button
                  onClick={resetTheme}
                  className="mt-3 text-xs underline"
                  style={{ color: "var(--muted)" }}
                >
                  Reset to default theme
                </button>
              )}
            </div>

            <a
              href={resumeUrl || "#contact"}
              target={resumeUrl ? "_blank" : undefined}
              rel={resumeUrl ? "noreferrer" : undefined}
              onClick={
                !resumeUrl ? () => scrollToSection("contact") : undefined
              }
              className="mt-5 flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--accent-foreground)",
              }}
            >
              {resumeUrl ? "Download Resume" : "Let's Talk"}
              <ArrowUpRight size={15} />
            </a>
          </div>
        )}
      </header>
    </>
  );
}
