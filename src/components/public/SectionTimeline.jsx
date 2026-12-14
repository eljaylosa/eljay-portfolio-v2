import { useEffect, useState } from "react";

const SECTIONS = [
  { id: "home", label: "Home", number: "01" },
  { id: "about", label: "About", number: "02" },
  { id: "projects", label: "Projects", number: "03" },
  { id: "skills", label: "Skills", number: "04" },
  { id: "experience", label: "Experience", number: "05" },
  { id: "education", label: "Education", number: "06" },
  { id: "certificates", label: "Certificates", number: "07" },
  { id: "contact", label: "Contact", number: "08" },
];

export default function SectionTimeline() {
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const elements = SECTIONS.map((section) =>
      document.getElementById(section.id)
    ).filter(Boolean);

    if (!elements.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible[0]) {
          setActiveSection(visible[0].target.id);
        }
      },
      {
        rootMargin: "-30% 0px -50% 0px",
        threshold: [0, 0.15, 0.3, 0.5, 0.75],
      }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  function navigateTo(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setActiveSection(id);
  }

  return (
    <aside
      className="fixed right-5 top-1/2 z-40 hidden -translate-y-1/2 lg:block"
      aria-label="Section navigation"
    >
      <div className="flex flex-col items-center">
        {/* Timeline Line */}
        <div
          className="absolute bottom-3 top-3 left-1/2 w-px -translate-x-1/2"
          style={{ backgroundColor: "var(--border)" }}
        />

        {SECTIONS.map((section, index) => {
          const active = activeSection === section.id;

          return (
            <button
              key={section.id}
              onClick={() => navigateTo(section.id)}
              aria-label={`Navigate to ${section.label}`}
              aria-current={active ? "location" : undefined}
              className="group relative flex h-10 w-10 items-center justify-center"
              style={{ zIndex: 1 }}
            >
              {/* Timeline Node */}
              <span
                className="relative flex h-[9px] w-[9px] items-center justify-center rounded-full border transition-all duration-300 group-hover:scale-125"
                style={{
                  backgroundColor: active
                    ? "var(--timeline)"
                    : "var(--background)",
                  borderColor: active ? "var(--timeline)" : "var(--muted)",
                  boxShadow: active ? "0 0 12px var(--timeline)" : "none",
                  transform: active ? "scale(1.25)" : "scale(1)",
                }}
              />

              {/* Tooltip */}
              <span
                className="pointer-events-none absolute right-12 whitespace-nowrap rounded-md border px-3 py-2 text-[10px] font-medium tracking-wider opacity-0 shadow-lg transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
                style={{
                  backgroundColor: "var(--surface-elevated)",
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                  transform: "translateX(6px)",
                }}
              >
                <span className="mr-2" style={{ color: "var(--accent)" }}>
                  {section.number}
                </span>
                {section.label}
              </span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}
