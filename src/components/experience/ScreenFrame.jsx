import { useExperience } from "../../contexts/ExperienceContext";

export default function ScreenFrame({
  number,
  eyebrow,
  title,
  description,
  backgroundVideo,
  children,
}) {
  const { returnToMenu, transitioning } = useExperience();

  return (
    <main
      className={`relative isolate flex min-h-[100svh] w-full flex-col overflow-x-hidden bg-[#050B18] px-4 pb-5 pt-3 text-white sm:px-10 sm:pb-6 sm:pt-4 lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden lg:px-16 ${
        transitioning ? "pointer-events-none" : ""
      }`}
    >
      {/* VIDEO BACKGROUND */}
      <div
        className="pointer-events-none absolute inset-0 z-0 overflow-hidden bg-[#050B18]"
        aria-hidden="true"
      >
        {backgroundVideo && (
          <video
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
            className="absolute inset-0 h-full w-full object-cover opacity-50"
          >
            <source src={backgroundVideo} type="video/mp4" />
          </video>
        )}

        <div className="absolute inset-0 bg-[#030817]/65" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_65%_35%,rgba(20,100,210,0.22),transparent_65%)]" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030817]/90 via-transparent to-[#030817]/50" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,rgba(2,6,18,0.55)_100%)]" />

        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(120,180,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(120,180,255,0.3) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
          }}
        />
      </div>

      {/* HEADER */}
      <header className="relative z-20 flex shrink-0 items-center justify-between gap-3 border-b border-white/[0.08] pb-3 sm:pb-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="h-2 w-2 shrink-0 rotate-45 bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.7)]" />

          <span className="truncate text-[9px] font-bold tracking-[0.2em] text-slate-200 sm:text-xs sm:tracking-[0.3em]">
            ELJAY STUDIO
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2 text-[8px] tracking-[0.12em] text-slate-500 sm:gap-3 sm:text-[10px] sm:tracking-[0.2em]">
          <span className="hidden sm:inline">ARCHIVE</span>
          <span className="text-blue-400">/</span>
          <span className="font-semibold text-cyan-300">{number}</span>
          <span className="text-slate-700">—</span>
          <span>07</span>
        </div>
      </header>

      {/* CONTENT */}
      <section className="relative z-10 min-h-0 flex-1 py-3 sm:py-5 lg:overflow-y-auto lg:overscroll-y-contain lg:py-5">
        <div className="mx-auto w-full max-w-7xl">
          {(eyebrow || title || description) && (
            <div className="mb-4 sm:mb-6">
              {eyebrow && (
                <div className="mb-2 flex items-center gap-3">
                  <div className="h-px w-6 bg-cyan-400 sm:w-8" />

                  <p className="text-[9px] font-bold tracking-[0.22em] text-cyan-300 sm:text-xs sm:tracking-[0.3em]">
                    {eyebrow}
                  </p>
                </div>
              )}

              {title && (
                <h1 className="break-words text-[clamp(2.2rem,8vw,5rem)] font-black leading-[0.88] tracking-[-0.075em] text-white">
                  {title}
                  <span className="text-blue-400">.</span>
                </h1>
              )}

              {description && (
                <p className="mt-3 max-w-2xl text-xs leading-6 tracking-wide text-slate-300/80 sm:mt-4 sm:text-sm sm:leading-7">
                  {description}
                </p>
              )}
            </div>
          )}

          <div className="w-full pb-4 sm:pb-5">{children}</div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="relative z-20 flex shrink-0 flex-col-reverse items-start justify-between gap-2 border-t border-white/[0.08] pt-3 sm:flex-row sm:items-center sm:gap-5 sm:pt-3">
        <button
          type="button"
          onClick={returnToMenu}
          disabled={transitioning}
          className="group inline-flex min-h-9 items-center gap-3 text-[9px] font-bold tracking-[0.18em] text-slate-400 transition-colors duration-300 hover:text-cyan-300 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050B18] sm:text-[10px] sm:tracking-[0.22em]"
        >
          <span className="text-lg transition-transform duration-300 group-hover:-translate-x-1">
            ←
          </span>
          BACK TO MENU
        </button>

        <span className="text-[8px] tracking-[0.2em] text-slate-400/70 sm:text-[9px] sm:tracking-[0.25em]">
          ELJAY STUDIO <span className="mx-2 text-blue-400">·</span> 2026
        </span>
      </footer>
    </main>
  );
}
