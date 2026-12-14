import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Download,
  MapPin,
  Sparkles,
} from "lucide-react";

import { supabase } from "../../services/supabase";
import { Reveal, TextReveal, ImageReveal } from "./Reveal";

const DEFAULT_PROFILE = {
  full_name: "Eljay Losa",
  headline: "2nd Year IT Student • Aspiring Web Developer",
  bio: "I build digital experiences through code, creativity, and continuous learning. Currently exploring web development and UI/UX design.",
  profile_image: null,
  resume_url: null,
  location: "Bataan, Philippines",
  availability: "Open to opportunities",
};

export default function HeroSection() {
  const [profile, setProfile] = useState(DEFAULT_PROFILE);

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select(
          "full_name, headline, bio, profile_image, resume_url, location, availability"
        )
        .eq("status", "published")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      if (!error && data) {
        setProfile({
          ...DEFAULT_PROFILE,
          ...data,
        });
      }
    }

    fetchProfile();

    return () => {
      active = false;
    };
  }, []);

  function scrollToSection(id) {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  const firstName = profile.full_name?.trim().split(" ")[0] || "Eljay";

  const remainingName =
    profile.full_name?.trim().split(" ").slice(1).join(" ") || "";

  return (
    <section
      id="home"
      className="theme-bg theme-text relative flex min-h-screen items-center overflow-hidden px-6 pb-20 pt-32 sm:px-10 lg:px-16"
    >
      {/* Background Details */}
      <div
        className="pointer-events-none absolute -right-40 top-20 h-[500px] w-[500px] rounded-full blur-[150px] opacity-[0.09]"
        style={{ backgroundColor: "var(--accent)" }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-[1500px] items-center gap-12 lg:grid-cols-[1.15fr_0.85fr] lg:gap-8">
        {/* LEFT — Editorial Typography */}
        <div className="relative z-20">
          <Reveal direction="up" delay={0.1}>
            <div className="mb-8 flex flex-wrap items-center gap-4">
              <div
                className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.24em] sm:text-xs"
                style={{ color: "var(--accent)" }}
              >
                <Sparkles size={14} />
                Independent Creative Developer
              </div>

              <span
                className="hidden h-px w-12 sm:block"
                style={{ backgroundColor: "var(--border)" }}
              />

              <span
                className="text-[10px] uppercase tracking-[0.18em]"
                style={{ color: "var(--muted)" }}
              >
                Philippines · 2026
              </span>
            </div>
          </Reveal>

          {/* Main Heading */}
          <h1 className="max-w-[950px] text-[clamp(3.5rem,9vw,8.5rem)] font-bold uppercase leading-[0.88] tracking-[-0.075em]">
            <span className="block">
              <TextReveal text="I CREATE" stagger={0.07} />
            </span>

            <span className="mt-2 block">
              <TextReveal text="DIGITAL" delay={0.2} stagger={0.07} />
            </span>

            <span className="mt-2 block" style={{ color: "var(--accent)" }}>
              <TextReveal text="EXPERIENCES." delay={0.4} stagger={0.055} />
            </span>
          </h1>

          {/* Personal Identity */}
          <Reveal delay={0.55}>
            <div className="mt-9 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-10">
              <div className="shrink-0">
                <p
                  className="text-[10px] uppercase tracking-[0.2em]"
                  style={{ color: "var(--muted)" }}
                >
                  THE PERSON BEHIND THE WORK
                </p>

                <p className="mt-2 text-xl font-semibold tracking-tight sm:text-2xl">
                  {firstName} {remainingName}
                </p>

                <p className="mt-1 text-xs" style={{ color: "var(--accent)" }}>
                  {profile.headline}
                </p>
              </div>

              <div className="max-w-sm">
                <p
                  className="text-sm leading-7 sm:text-base"
                  style={{ color: "var(--muted)" }}
                >
                  {profile.bio}
                </p>

                {profile.location && (
                  <div
                    className="mt-4 flex items-center gap-2 text-xs"
                    style={{ color: "var(--muted)" }}
                  >
                    <MapPin size={14} style={{ color: "var(--accent)" }} />
                    {profile.location}
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {/* Actions */}
          <Reveal delay={0.7}>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <button
                onClick={() => scrollToSection("projects")}
                className="group flex items-center gap-4 px-6 py-4 text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: "var(--accent)",
                  color: "var(--accent-foreground)",
                }}
              >
                Explore My Work
                <ArrowUpRight
                  size={16}
                  className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                />
              </button>

              <button
                onClick={() => scrollToSection("contact")}
                className="flex items-center gap-3 border px-6 py-4 text-xs font-semibold uppercase tracking-wider transition-all duration-300 hover:-translate-y-1"
                style={{
                  borderColor: "var(--border)",
                  color: "var(--foreground)",
                }}
              >
                Let's Talk
                <ArrowUpRight size={16} />
              </button>

              {profile.resume_url && (
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 px-3 py-3 text-xs transition-opacity hover:opacity-60"
                  style={{ color: "var(--muted)" }}
                >
                  <Download size={15} />
                  Resume
                </a>
              )}
            </div>
          </Reveal>

          {/* Availability */}
          <Reveal delay={0.85}>
            <div className="mt-12 flex items-center gap-3">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  backgroundColor: "var(--accent)",
                  boxShadow: "0 0 12px var(--accent)",
                }}
              />

              <span
                className="text-[10px] uppercase tracking-[0.18em]"
                style={{ color: "var(--muted)" }}
              >
                {profile.availability}
              </span>
            </div>
          </Reveal>
        </div>

        {/* RIGHT — Editorial Portrait */}
        <div className="relative mx-auto mt-8 w-full max-w-[540px] lg:mt-0 lg:ml-auto">
          {/* Vertical Index */}
          <Reveal direction="left" delay={0.4}>
            <div
              className="absolute -right-3 top-0 hidden -translate-y-full text-[9px] uppercase tracking-[0.3em] sm:block lg:-right-8"
              style={{ color: "var(--muted)" }}
            >
              ELJAY STUDIO® — PERSONAL ARCHIVE
            </div>
          </Reveal>

          {/* Decorative Number */}
          <div
            className="pointer-events-none absolute -left-8 -top-12 z-0 select-none text-[100px] font-bold leading-none tracking-tighter opacity-[0.07] sm:-left-12 sm:-top-16 sm:text-[150px]"
            style={{ color: "var(--accent)" }}
          >
            01
          </div>

          {/* Portrait */}
          <div className="relative z-10">
            {profile.profile_image ? (
              <ImageReveal
                src={profile.profile_image}
                alt={profile.full_name || "Portfolio portrait"}
                className="relative"
                imageClassName="aspect-[4/5] w-full object-cover"
                delay={0.3}
              />
            ) : (
              <Reveal direction="up" delay={0.3}>
                <div
                  className="relative flex aspect-[4/5] w-full items-center justify-center overflow-hidden"
                  style={{
                    backgroundColor: "var(--surface)",
                    border: "1px solid var(--border)",
                  }}
                >
                  <div
                    className="absolute inset-0 opacity-20"
                    style={{
                      backgroundImage:
                        "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
                      backgroundSize: "40px 40px",
                    }}
                  />

                  <div className="relative text-center">
                    <p
                      className="text-[clamp(7rem,15vw,12rem)] font-bold leading-none tracking-tighter"
                      style={{ color: "var(--accent)" }}
                    >
                      {firstName.charAt(0)}
                    </p>

                    <p
                      className="mt-4 text-[10px] uppercase tracking-[0.25em]"
                      style={{ color: "var(--muted)" }}
                    >
                      Portrait coming soon
                    </p>
                  </div>
                </div>
              </Reveal>
            )}

            {/* Portrait Corner Details */}
            <div
              className="pointer-events-none absolute -bottom-3 -left-3 h-24 w-24 border-b-2 border-l-2 sm:-bottom-5 sm:-left-5 sm:h-32 sm:w-32"
              style={{ borderColor: "var(--accent)" }}
            />

            <div
              className="pointer-events-none absolute -right-3 -top-3 h-24 w-24 border-r-2 border-t-2 sm:-right-5 sm:-top-5 sm:h-32 sm:w-32"
              style={{ borderColor: "var(--accent)" }}
            />
          </div>

          {/* Floating Portrait Information */}
          <Reveal direction="left" delay={0.8}>
            <div
              className="absolute -bottom-7 -left-2 z-20 max-w-[230px] border p-4 shadow-xl sm:-left-10 sm:p-5"
              style={{
                backgroundColor: "var(--surface-elevated)",
                borderColor: "var(--border)",
              }}
            >
              <p
                className="text-[9px] uppercase tracking-[0.2em]"
                style={{ color: "var(--muted)" }}
              >
                CURRENTLY EXPLORING
              </p>

              <p className="mt-2 text-sm font-semibold">
                Code. Design. Creativity.
              </p>

              <div
                className="mt-3 h-px w-full"
                style={{ backgroundColor: "var(--border)" }}
              />

              <p
                className="mt-3 text-[9px] uppercase tracking-[0.15em]"
                style={{ color: "var(--accent)" }}
              >
                ALWAYS BUILDING SOMETHING.
              </p>
            </div>
          </Reveal>

          {/* Image Side Label */}
          <div
            className="absolute -right-4 bottom-8 hidden text-[9px] uppercase tracking-[0.25em] sm:block lg:-right-8"
            style={{ color: "var(--muted)" }}
          >
            CREATIVE MIND · DIGITAL WORLD
          </div>
        </div>
      </div>

      {/* Bottom Scroll Indicator */}
      <Reveal delay={1}>
        <button
          onClick={() => scrollToSection("about")}
          className="absolute bottom-7 left-6 hidden items-center gap-3 text-[9px] uppercase tracking-[0.2em] transition-opacity hover:opacity-60 sm:flex lg:left-16"
          style={{ color: "var(--muted)" }}
        >
          <span
            className="flex h-9 w-9 items-center justify-center rounded-full border"
            style={{ borderColor: "var(--border)" }}
          >
            <ArrowDown size={14} />
          </span>
          Scroll to explore
        </button>
      </Reveal>

      {/* Bottom Index */}
      <div
        className="absolute bottom-7 right-6 hidden text-[9px] uppercase tracking-[0.2em] sm:block lg:right-16"
        style={{ color: "var(--muted)" }}
      >
        PORTFOLIO — 2026
      </div>
    </section>
  );
}
