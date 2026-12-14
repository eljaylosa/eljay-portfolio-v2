import { useExperience } from "../../contexts/ExperienceContext";

const screenContent = {
  profile: {
    number: "01",
    title: "PROFILE",
    subtitle: "THE PERSON BEHIND THE WORK",
    description: "A closer look at the creator behind ELJAY STUDIO.",
  },
  projects: {
    number: "02",
    title: "PROJECTS",
    subtitle: "SELECTED CREATIONS",
    description: "A collection of projects, experiments, and ideas.",
  },
  skills: {
    number: "03",
    title: "SKILLS",
    subtitle: "TOOLS OF THE TRADE",
    description: "Technologies, tools, and creative capabilities.",
  },
  experience: {
    number: "04",
    title: "EXPERIENCE",
    subtitle: "THE JOURNEY SO FAR",
    description: "Learning experiences and professional milestones.",
  },
  education: {
    number: "05",
    title: "EDUCATION",
    subtitle: "WHERE IT BEGAN",
    description: "Academic background and continuous learning.",
  },
  certificates: {
    number: "06",
    title: "CERTIFICATES",
    subtitle: "PROOF OF PROGRESS",
    description: "Certifications and completed learning programs.",
  },
  contact: {
    number: "07",
    title: "CONTACT",
    subtitle: "LET'S CONNECT",
    description: "Have an idea or opportunity? Let's talk.",
  },
};

export default function ScreenTransition() {
  const { activeScreen, returnToMenu } = useExperience();

  const content = screenContent[activeScreen];

  if (!content) return null;

  return (
    <main
      key={activeScreen}
      className="relative isolate flex min-h-screen min-h-[100svh] w-full flex-col overflow-hidden bg-[#050B18] px-6 pb-6 pt-7 text-white sm:px-10 sm:pb-8 sm:pt-9 lg:px-16"
    >
      {/* Screen atmosphere */}
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_40%,rgba(20,75,160,0.15),transparent_65%)]" />

        <div className="absolute -right-40 top-[-20%] h-[550px] w-[550px] rounded-full bg-blue-600/[0.10] blur-[150px]" />

        <div className="absolute -bottom-60 -left-40 h-[550px] w-[550px] rounded-full bg-cyan-500/[0.07] blur-[150px]" />

        <div
          className="absolute inset-0 opacity-[0.045]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(120,180,255,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(120,180,255,0.35) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />

        <div className="absolute right-[-15%] top-[15%] aspect-square w-[65vw] rounded-full border border-blue-400/[0.07]" />

        <div className="absolute right-[-10%] top-[20%] aspect-square w-[55vw] rounded-full border border-cyan-300/[0.06]" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(2,6,18,0.55)_100%)]" />
      </div>

      {/* Header */}
      <header className="relative z-10 flex items-center justify-between border-b border-white/[0.08] pb-5">
        <div className="flex items-center gap-3">
          <div className="h-2 w-2 rotate-45 bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.7)]" />

          <span className="text-[10px] font-bold tracking-[0.3em] text-slate-200 sm:text-xs">
            ELJAY STUDIO
          </span>
        </div>

        <div className="flex items-center gap-3 text-[9px] tracking-[0.2em] text-slate-500 sm:text-[10px]">
          <span className="hidden sm:inline">ARCHIVE</span>
          <span className="text-blue-400">/</span>
          <span className="font-semibold text-cyan-300">{content.number}</span>
          <span className="text-slate-700">—</span>
          <span>07</span>
        </div>
      </header>

      {/* Main section */}
      <section className="relative z-10 flex flex-1 flex-col justify-center py-16 sm:py-20 lg:py-24">
        <div className="mb-7 flex items-center gap-3">
          <div className="h-px w-8 bg-cyan-400" />

          <p className="text-[10px] font-semibold tracking-[0.35em] text-cyan-300 sm:text-xs">
            {content.subtitle}
          </p>
        </div>

        <div className="relative">
          <span className="pointer-events-none absolute -left-2 -top-12 select-none text-[clamp(8rem,20vw,17rem)] font-black leading-none tracking-tighter text-blue-400/[0.035]">
            {content.number}
          </span>

          <h1 className="relative text-[clamp(3.5rem,11vw,9rem)] font-black leading-[0.85] tracking-[-0.075em] text-white">
            {content.title}
            <span className="text-blue-400">.</span>
          </h1>
        </div>

        <p className="mt-8 max-w-xl text-sm leading-8 tracking-wide text-slate-400 sm:text-base">
          {content.description}
        </p>

        {/* Content placeholder */}
        <div className="group relative mt-14 max-w-3xl overflow-hidden border border-blue-300/15 bg-blue-400/[0.035] p-6 transition-colors duration-300 hover:border-blue-300/30 hover:bg-blue-400/[0.055] sm:p-9">
          <div className="absolute left-0 top-0 h-full w-[2px] bg-gradient-to-b from-cyan-300 via-blue-500 to-transparent" />

          <div className="flex items-center justify-between gap-4">
            <span className="text-[9px] font-bold tracking-[0.3em] text-cyan-300 sm:text-[10px]">
              CONTENT MODULE
            </span>

            <span className="text-[9px] tracking-[0.2em] text-slate-600">
              ES / {content.number}
            </span>
          </div>

          <p className="mt-5 max-w-lg text-sm leading-7 text-slate-400">
            This section will be connected to your published portfolio data
            during the data integration step.
          </p>

          <div className="mt-7 flex items-center gap-2">
            <div className="h-1 w-1 rounded-full bg-cyan-300" />
            <div className="h-px w-12 bg-blue-400/40" />
            <span className="text-[9px] tracking-[0.2em] text-slate-600">
              MODULE PENDING
            </span>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 flex flex-col-reverse items-start justify-between gap-5 border-t border-white/[0.08] pt-5 sm:flex-row sm:items-center">
        <button
          type="button"
          onClick={returnToMenu}
          className="group inline-flex items-center gap-3 text-[10px] font-bold tracking-[0.22em] text-slate-400 transition-colors duration-300 hover:text-cyan-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050B18]"
        >
          <span className="text-lg transition-transform duration-300 group-hover:-translate-x-1">
            ←
          </span>
          BACK TO MENU
        </button>

        <span className="text-[9px] tracking-[0.25em] text-slate-600">
          ELJAY STUDIO <span className="mx-2 text-blue-400">·</span> 2026
        </span>
      </footer>
    </main>
  );
}
