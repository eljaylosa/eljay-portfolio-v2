import { useEffect, useState } from "react";
import { ArrowUpRight, Code2, Lightbulb, Palette, MapPin } from "lucide-react";
import { supabase } from "../../services/supabase";

const DEFAULT_ABOUT = {
  full_name: "Eljay Losa",
  headline: "IT Student & Aspiring Web Developer",
  bio: "I'm an Information Technology student passionate about building meaningful digital experiences. I enjoy exploring web development, designing interfaces, and turning ideas into functional projects.",
  location: "Bataan, Philippines",
};

const INTERESTS = [
  {
    number: "01",
    title: "Web Development",
    description:
      "Building responsive, functional, and user-focused websites and applications.",
    icon: Code2,
  },
  {
    number: "02",
    title: "UI / UX Design",
    description:
      "Exploring visual design, user experience, and thoughtful digital interfaces.",
    icon: Palette,
  },
  {
    number: "03",
    title: "Creative Problem Solving",
    description:
      "Turning ideas and real-world problems into useful digital solutions.",
    icon: Lightbulb,
  },
];

export default function AboutSection() {
  const [profile, setProfile] = useState(DEFAULT_ABOUT);

  useEffect(() => {
    let active = true;

    async function fetchProfile() {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, headline, bio, location")
        .eq("status", "published")
        .order("updated_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;

      if (!error && data) {
        setProfile({
          ...DEFAULT_ABOUT,
          ...data,
        });
      }
    }

    fetchProfile();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section
      id="about"
      className="relative overflow-hidden theme-bg theme-text"
    >
      <div className="mx-auto max-w-[1440px] px-6 py-28 sm:px-10 lg:px-16 lg:py-36">
        {/* Section Header */}
        <div className="grid gap-10 lg:grid-cols-[0.7fr_1.3fr]">
          <div>
            <p
              className="flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.22em]"
              style={{ color: "var(--accent)" }}
            >
              <span
                className="h-px w-8"
                style={{ backgroundColor: "var(--accent)" }}
              />
              01 — About Me
            </p>

            <h2 className="mt-6 text-4xl font-bold tracking-[-0.05em] sm:text-5xl lg:text-6xl">
              Beyond the
              <span className="block mt-1" style={{ color: "var(--accent)" }}>
                screen.
              </span>
            </h2>
          </div>

          <div className="max-w-2xl lg:pt-10">
            <p
              className="text-xl font-medium leading-relaxed sm:text-2xl"
              style={{ color: "var(--foreground)" }}
            >
              I'm {profile.full_name}, an individual who enjoys combining
              technology, creativity, and curiosity to build things that matter.
            </p>

            <p
              className="mt-6 text-sm leading-8 sm:text-base"
              style={{ color: "var(--muted)" }}
            >
              {profile.bio}
            </p>

            {profile.location && (
              <div
                className="mt-7 inline-flex items-center gap-2 text-xs"
                style={{ color: "var(--muted)" }}
              >
                <MapPin size={15} style={{ color: "var(--accent)" }} />
                {profile.location}
              </div>
            )}
          </div>
        </div>

        {/* Divider */}
        <div
          className="my-20 h-px w-full"
          style={{ backgroundColor: "var(--border)" }}
        />

        {/* Interests */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <p
              className="text-[10px] font-semibold uppercase tracking-[0.2em]"
              style={{ color: "var(--muted)" }}
            >
              What drives me
            </p>

            <h3 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
              Areas of interest
            </h3>
          </div>

          <p
            className="max-w-sm text-sm leading-7"
            style={{ color: "var(--muted)" }}
          >
            The things I enjoy exploring, learning, and continuously improving.
          </p>
        </div>

        {/* Interest Cards */}
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {INTERESTS.map((interest) => {
            const Icon = interest.icon;

            return (
              <article
                key={interest.number}
                className="group relative overflow-hidden rounded-xl border p-7 transition-all duration-300 hover:-translate-y-1"
                style={{
                  backgroundColor: "var(--surface)",
                  borderColor: "var(--border)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span
                    className="text-xs font-medium tracking-widest"
                    style={{ color: "var(--accent)" }}
                  >
                    {interest.number}
                  </span>

                  <Icon
                    size={21}
                    strokeWidth={1.5}
                    style={{ color: "var(--accent)" }}
                  />
                </div>

                <h4 className="mt-12 text-lg font-semibold">
                  {interest.title}
                </h4>

                <p
                  className="mt-3 text-sm leading-7"
                  style={{ color: "var(--muted)" }}
                >
                  {interest.description}
                </p>

                <div
                  className="absolute bottom-0 left-0 h-[2px] w-0 transition-all duration-500 group-hover:w-full"
                  style={{ backgroundColor: "var(--accent)" }}
                />
              </article>
            );
          })}
        </div>

        {/* Closing Statement */}
        <div
          className="mt-20 flex flex-col justify-between gap-6 border-t pt-8 sm:flex-row sm:items-center"
          style={{ borderColor: "var(--border)" }}
        >
          <p
            className="max-w-xl text-sm leading-7"
            style={{ color: "var(--muted)" }}
          >
            Every project is an opportunity to learn something new, improve my
            craft, and create something meaningful.
          </p>

          <button
            onClick={() =>
              document.getElementById("projects")?.scrollIntoView({
                behavior: "smooth",
              })
            }
            className="group inline-flex shrink-0 items-center gap-3 text-xs font-semibold"
            style={{ color: "var(--accent)" }}
          >
            Explore my projects
            <ArrowUpRight
              size={16}
              className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
            />
          </button>
        </div>
      </div>
    </section>
  );
}
