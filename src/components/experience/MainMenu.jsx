import { useEffect, useState } from "react";
import { useExperience } from "../../contexts/ExperienceContext";
import { playSfx } from "../../services/experienceAudio";
import MenuItem from "./MenuItem";
import AudioControls from "./AudioControls";
import MusicPlayer from "./MusicPlayer";
import VisitorIdentity from "./VisitorIdentity";

const MENU_VIDEO = "/videos/menu-background.mp4";

export default function MainMenu() {
  const {
    screens,
    selectedIndex,
    openScreen,
    returnToTitle,
    moveSelection,
    audioSettings,
    transitioning,
  } = useExperience();

  const [audioPanelOpen, setAudioPanelOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target;

      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target instanceof HTMLButtonElement
      ) {
        return;
      }

      if (transitioning) return;

      if (event.key === "ArrowDown") {
        event.preventDefault();
        moveSelection(1);
      }

      if (event.key === "ArrowUp") {
        event.preventDefault();
        moveSelection(-1);
      }

      if (event.key === "Enter") {
        event.preventDefault();

        const selectedScreen = screens[selectedIndex];

        if (selectedScreen) {
          openScreen(selectedScreen.id);
        }
      }

      if (event.key === "Escape" && audioPanelOpen) {
        setAudioPanelOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    audioPanelOpen,
    moveSelection,
    openScreen,
    screens,
    selectedIndex,
    transitioning,
  ]);

  return (
    <main
      className={`
        relative isolate flex min-h-[100svh] h-auto w-full flex-col
        overflow-x-clip overflow-y-visible
        bg-[#030817] px-4 pt-4 pb-28 text-[#EDF6FF]
        min-[480px]:px-6 min-[480px]:pb-32
        sm:px-8 sm:pt-6 sm:pb-36
        lg:h-[100dvh] lg:min-h-[600px] lg:overflow-hidden
        lg:px-14 lg:py-8 lg:pb-8 xl:px-20
        ${transitioning ? "pointer-events-none" : ""}
      `}
    >
      {/* VIDEO BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 -z-30 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
          className="absolute inset-0 h-full w-full object-cover opacity-[0.85]"
        >
          <source src={MENU_VIDEO} type="video/mp4" />
        </video>

        <div className="absolute inset-0 bg-[#030817]/35" />

        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_75%_45%,rgba(0,105,255,0.24),transparent_55%),radial-gradient(ellipse_at_10%_90%,rgba(0,190,255,0.12),transparent_45%)]" />

        <div className="absolute inset-0 bg-gradient-to-r from-[#030817]/65 via-[#030817]/25 to-[#030817]/10" />

        <div className="absolute inset-0 bg-gradient-to-t from-[#030817]/75 via-transparent to-[#030817]/25" />
      </div>

      {/* ATMOSPHERE */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-20 opacity-[0.13] [background-image:linear-gradient(rgba(130,190,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(130,190,255,0.12)_1px,transparent_1px)] [background-size:70px_70px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-40 top-[15%] -z-20 size-[550px] rounded-full border border-blue-300/[0.12]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 top-[22%] -z-20 size-[400px] rounded-full border border-cyan-300/[0.08]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-48 left-[30%] -z-20 size-[450px] rounded-full bg-blue-600/15 blur-[130px]"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 opacity-[0.035] [background-image:url('data:image/svg+xml,%3Csvg viewBox=%270 0 180 180%27 xmlns=%27http://www.w3.org/2000/svg%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%270.9%27 numOctaves%273%27 stitchTiles%3D%27stitch%27/%3E%3C/filter%3E%3Crect width=%27100%25%27 height=%27100%25%27 filter=%27url(%23n)%27 opacity=%270.5%27/%3E%3C/svg%3E')]"
      />

      {/* HEADER */}
      <header className="relative z-[100] flex w-full shrink-0 items-center justify-between gap-2 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <div className="relative grid size-9 shrink-0 place-items-center border border-cyan-200/50 bg-blue-500/10 text-lg font-black text-cyan-100 shadow-[0_0_25px_rgba(0,160,255,0.12)] sm:size-12 sm:text-xl">
            E.
            <span className="absolute -bottom-1 -right-1 size-2 border border-[#030817] bg-cyan-300 shadow-[0_0_10px_#67DFFF]" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-[9px] font-black tracking-[0.16em] text-white min-[380px]:text-[10px] min-[380px]:tracking-[0.2em] sm:text-sm sm:tracking-[0.28em]">
              ELJAY STUDIO
            </p>
            <p className="mt-1 hidden text-[9px] tracking-[0.2em] text-blue-100/50 sm:block">
              INTERACTIVE PORTFOLIO SYSTEM
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 min-[380px]:gap-2 sm:gap-3">
          <div className="hidden items-center gap-2 font-mono text-[9px] tracking-[0.2em] text-blue-100/70 xl:flex">
            <span className="size-1.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_12px_#67DFFF]" />
            SYSTEM ONLINE
          </div>

          <button
            type="button"
            onClick={returnToTitle}
            disabled={transitioning}
            aria-label="Return to title screen"
            className="group flex h-9 min-w-9 items-center justify-center gap-1.5 border border-blue-200/20 bg-[#07152C]/75 px-2 font-mono text-[8px] tracking-[0.08em] text-blue-100/80 backdrop-blur-md transition duration-300 hover:border-cyan-200/60 hover:bg-blue-500/15 hover:text-cyan-100 disabled:cursor-not-allowed disabled:opacity-40 min-[380px]:px-2.5 sm:h-10 sm:gap-2 sm:px-4 sm:text-[9px]"
          >
            <span className="text-sm transition-transform duration-300 group-hover:-translate-x-1">
              ←
            </span>
            TITLE
            <span className="hidden min-[380px]:inline">SCREEN</span>
          </button>

          {/* AUDIO SETTINGS */}
          <div className="relative z-[100]">
            <button
              type="button"
              onClick={() => setAudioPanelOpen((current) => !current)}
              aria-label="Open audio settings"
              aria-expanded={audioPanelOpen}
              aria-pressed={audioSettings.muted}
              className="group flex h-9 min-w-9 items-center justify-center gap-1.5 border border-blue-200/20 bg-[#07152C]/75 px-2 font-mono text-[8px] tracking-[0.08em] text-blue-100 backdrop-blur-md transition duration-300 hover:border-cyan-200/60 hover:bg-blue-500/15 hover:text-cyan-100 min-[380px]:px-2.5 sm:h-10 sm:gap-2 sm:px-4 sm:text-[9px]"
            >
              <span className="hidden min-[380px]:inline">
                {audioSettings.muted ? "SOUND OFF" : "SOUND ON"}
              </span>

              <span className="text-base transition-transform duration-300 group-hover:scale-110">
                {audioSettings.muted ? "×" : "♪"}
              </span>
            </button>

            {audioPanelOpen && (
              <AudioControls onClose={() => setAudioPanelOpen(false)} />
            )}
          </div>
        </div>
      </header>

      {/* MAIN CONTENT */}
      <section
        className="
          relative z-10 mx-auto flex w-full max-w-[1450px]
          flex-col gap-7 py-7
          min-[480px]:gap-8 min-[480px]:py-9
          sm:gap-12 sm:py-14
          lg:min-h-0 lg:flex-1 lg:grid
          lg:grid-cols-[0.9fr_1.1fr] lg:items-center
          lg:gap-16 lg:py-8
          xl:gap-24
        "
      >
        {/* HERO */}
        <div className="order-1 flex min-w-0 flex-col justify-center lg:order-2">
          <div className="flex items-center gap-2.5 font-mono text-[7px] tracking-[0.16em] text-cyan-200 min-[380px]:text-[8px] min-[380px]:tracking-[0.22em] sm:gap-3 sm:text-[10px] sm:tracking-[0.3em]">
            <span className="h-px w-6 shrink-0 bg-cyan-300 shadow-[0_0_10px_#67DFFF] sm:w-9" />
            WELCOME TO MY PORTFOLIO
          </div>

          <h1
            className="
              mt-4 break-words text-[clamp(2.65rem,12.8vw,4.5rem)]
              font-black leading-[0.84] tracking-[-0.085em] text-white
              min-[380px]:text-[clamp(3rem,13vw,5rem)]
              min-[480px]:mt-5
              sm:mt-7 sm:text-[clamp(4rem,10vw,6.5rem)]
              lg:mt-7 lg:text-[clamp(3.5rem,8vw,8.5rem)]
            "
          >
            BEYOND
            <span className="mt-1.5 block text-transparent [-webkit-text-stroke:1px_rgba(120,195,255,0.95)] min-[380px]:mt-2 sm:mt-3 sm:[-webkit-text-stroke:1.5px_rgba(120,195,255,0.95)]">
              CREATIVE
            </span>
            <span className="mt-1 block text-transparent [-webkit-text-stroke:1px_rgba(120,195,255,0.95)] sm:mt-2 sm:[-webkit-text-stroke:1.5px_rgba(120,195,255,0.95)]">
              MIND.
            </span>
          </h1>

          <p className="mt-4 max-w-md text-[10px] leading-[1.7] text-blue-50/65 min-[380px]:text-[11px] sm:mt-7 sm:text-sm sm:leading-7 lg:mt-9">
            A collection of my work, skills, experiences, and the journey behind
            every creation.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-blue-200/20 pt-3 font-mono text-[6px] tracking-[0.1em] text-blue-100/45 min-[380px]:text-[7px] sm:mt-8 sm:gap-x-8 sm:pt-5 sm:text-[9px] sm:tracking-[0.17em] lg:mt-10">
            <span>THE DIGITAL SPACE OF ELJAY LOSA</span>
            <span className="text-cyan-200/60">EST. 2026</span>
          </div>

          <div className="mt-7 hidden items-center gap-4 lg:flex">
            <div className="flex items-end gap-1">
              <span className="h-2 w-1 bg-cyan-300/40" />
              <span className="h-4 w-1 bg-cyan-300/70" />
              <span className="h-3 w-1 bg-cyan-300/50" />
              <span className="h-6 w-1 bg-cyan-300" />
              <span className="h-3 w-1 bg-cyan-300/50" />
              <span className="h-5 w-1 bg-cyan-300/70" />
              <span className="h-2 w-1 bg-cyan-300/40" />
            </div>

            <span className="font-mono text-[8px] tracking-[0.2em] text-blue-100/35">
              DIGITAL EXPERIENCE / 001
            </span>
          </div>
        </div>

        {/* NAVIGATION */}
        <nav
          aria-label="Portfolio sections"
          className="order-2 flex min-w-0 flex-col lg:order-1"
        >
          <div className="mb-3 flex items-center gap-3 sm:mb-5 sm:gap-4">
            <span className="h-px w-6 bg-cyan-300 shadow-[0_0_12px_#67DFFF] sm:w-8" />
            <span className="font-mono text-[7px] tracking-[0.18em] text-cyan-100/60 min-[380px]:text-[8px] sm:text-[9px] sm:tracking-[0.3em]">
              SELECT YOUR DESTINATION
            </span>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-5 top-0 hidden h-full w-[65%] -skew-x-[16deg] border-l border-cyan-300/10 bg-gradient-to-r from-blue-500/[0.07] to-transparent lg:block"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 top-3 hidden h-[90%] w-px bg-gradient-to-b from-transparent via-cyan-300/50 to-transparent lg:block"
            />

            <div className="lg:[perspective:1100px] lg:[perspective-origin:50%_50%]">
              <div className="flex flex-col gap-1 lg:[transform-style:preserve-3d]">
                {screens.map((screen, index) => (
                  <MenuItem
                    key={screen.id}
                    screen={screen}
                    index={index}
                    active={selectedIndex === index}
                    onClick={() => openScreen(screen.id)}
                    onHover={() => playSfx("hover")}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center gap-2 pl-1 sm:mt-5 sm:gap-3 sm:pl-2">
            <div className="flex shrink-0 items-center gap-[3px]">
              <span className="h-1 w-5 bg-cyan-300" />
              <span className="h-1 w-2 bg-blue-400/50" />
              <span className="h-1 w-1 bg-blue-400/30" />
            </div>

            <span className="font-mono text-[6px] tracking-[0.13em] text-blue-100/35 min-[380px]:text-[7px] sm:text-[8px] sm:tracking-[0.2em]">
              TAP TO OPEN / USE ARROW KEYS TO NAVIGATE
            </span>
          </div>
        </nav>
      </section>

      {/* FOOTER */}
      <footer
        className="
          relative z-[100] flex shrink-0 flex-wrap
          items-center justify-between gap-x-3 gap-y-2
          border-t border-blue-200/15 pt-3
          pr-20
          font-mono text-[6px] tracking-[0.08em] text-blue-100/45
          min-[380px]:text-[7px]
          sm:gap-4 sm:pt-5 sm:pr-36 sm:text-[9px] sm:tracking-[0.13em]
          lg:pr-0
        "
      >
        {/* LEFT: COPYRIGHT + VISITOR IDENTITY */}
        <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2">
          <span className="whitespace-nowrap">© 2026 ELJAY STUDIO</span>
          <VisitorIdentity />
        </div>

        {/* CENTER: NAVIGATION HINTS */}
        <div className="hidden items-center gap-2 sm:flex">
          <kbd className="border border-blue-200/20 bg-blue-950/30 px-2 py-1 text-blue-100">
            ↑
          </kbd>
          <kbd className="border border-blue-200/20 bg-blue-950/30 px-2 py-1 text-blue-100">
            ↓
          </kbd>
          <span className="mr-2">NAVIGATE</span>

          <kbd className="border border-blue-200/20 bg-blue-950/30 px-2 py-1 text-blue-100">
            ENTER
          </kbd>
          <span>SELECT</span>
        </div>

        {/* RIGHT: SIGNATURE */}
        <span className="ml-auto text-right">
          MADE WITH LOVE OF THIS LOVERBOY
        </span>
      </footer>

      {/* CORNER DETAILS */}
      <div className="pointer-events-none absolute bottom-0 right-0 h-12 w-12 border-b border-r border-cyan-300/30 sm:h-24 sm:w-24" />
      <div className="pointer-events-none absolute left-0 top-0 h-12 w-12 border-l border-t border-cyan-300/30 sm:h-24 sm:w-24" />

      <MusicPlayer />
    </main>
  );
}
