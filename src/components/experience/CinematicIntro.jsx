import { useEffect, useRef, useState } from "react";
import { useExperience } from "../../contexts/ExperienceContext";
import { playSfx } from "../../services/experienceAudio";

const ENTRY_NOTICE_KEY = "eljay-entry-notice-acknowledged";

export default function CinematicIntro({ musicReady = true }) {
  const { enterExperience, audioSettings, updateAudioSettings } =
    useExperience();

  const [ready, setReady] = useState(false);
  const [entering, setEntering] = useState(false);
  const [showNotice, setShowNotice] = useState(false);
  const enterLock = useRef(false);

  const audioOff =
    audioSettings?.muted ||
    ((audioSettings?.musicVolume ?? 0) === 0 &&
      (audioSettings?.sfxVolume ?? 0) === 0);

  useEffect(() => {
    const timer = window.setTimeout(() => setReady(true), 100);
    return () => window.clearTimeout(timer);
  }, []);

  const hasAcknowledgedNotice = () => {
    try {
      return localStorage.getItem(ENTRY_NOTICE_KEY) === "true";
    } catch {
      return false;
    }
  };

  const saveNoticeAcknowledgment = () => {
    try {
      localStorage.setItem(ENTRY_NOTICE_KEY, "true");
    } catch {
      // Continue normally if browser storage is unavailable.
    }
  };

  const handleEnter = () => {
    if (!musicReady || enterLock.current || entering) return;

    // Skip the reminder if the user has already acknowledged it.
    if (hasAcknowledgedNotice()) {
      handleContinue(false);
      return;
    }

    setShowNotice(true);
  };

  const handleContinue = (enableAudio) => {
    if (enterLock.current) return;

    enterLock.current = true;
    setEntering(true);
    setShowNotice(false);

    // Remember the user's acknowledgment permanently in this browser.
    saveNoticeAcknowledgment();

    if (enableAudio) {
      updateAudioSettings({ muted: false });
    }

    playSfx("transition");
    enterExperience();
  };

  return (
    <main className="relative isolate flex min-h-screen min-h-[100svh] w-full items-center justify-center overflow-hidden bg-[#030817] text-white">
      {/* BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {/* CINEMATIC BACKGROUND IMAGE */}
        <div
          className="intro-background-image absolute inset-0"
          style={{
            backgroundImage: "url('/images/cinematic-intro-bg.jpg')",
          }}
        />

        {/* DARK CINEMATIC OVERLAY */}
        <div className="absolute inset-0 bg-[#030817]/35" />

        {/* BLUE ATMOSPHERE */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_40%,rgba(0,105,255,0.25),transparent_65%)]" />

        {/* LIGHTING */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#030817]/20 via-transparent to-[#030817]/90" />

        {/* EXISTING EFFECTS */}
        <div className="intro-streak intro-streak-one" />
        <div className="intro-streak intro-streak-two" />
        <div className="intro-streak intro-streak-three" />

        <div className="intro-panel absolute -right-[20%] top-[-30%] h-[160%] w-[45%] -skew-x-[25deg] border-x border-blue-300/[0.10] bg-blue-500/[0.025]" />

        <div className="intro-panel intro-panel-delay absolute -left-[30%] top-[-30%] h-[160%] w-[30%] -skew-x-[25deg] border-x border-cyan-300/[0.08]" />

        {/* GRID */}
        <div className="absolute inset-0 opacity-[0.045] [background-image:linear-gradient(rgba(120,180,255,0.4)_1px,transparent_1px),linear-gradient(90deg,rgba(120,180,255,0.4)_1px,transparent_1px)] [background-size:70px_70px]" />

        {/* VIGNETTE */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_15%,#030817_100%)]" />
      </div>

      {/* CORNER DETAILS */}
      <div className="pointer-events-none absolute left-0 top-0 h-20 w-20 border-l border-t border-cyan-300/30 sm:h-28 sm:w-28" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-20 w-20 border-b border-r border-cyan-300/30 sm:h-28 sm:w-28" />

      {/* HEADER */}
      <div className="absolute left-7 right-7 top-7 flex items-center justify-between sm:left-12 sm:right-12">
        <span className="text-[10px] font-black tracking-[0.3em]">
          ELJAY <span className="text-cyan-300">POTFOLIO</span>
        </span>

        <span className="font-mono text-[9px] tracking-[0.2em] text-blue-100/40">
          ES — 001
        </span>
      </div>

      {/* MAIN TITLE */}
      <div className="relative z-10 flex w-full flex-col items-center px-5 text-center">
        <div
          className={`mb-8 flex items-center gap-3 transition-all duration-700 ${
            ready ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <span className="h-px w-8 bg-cyan-300/70" />

          <span className="font-mono text-[9px] tracking-[0.4em] text-cyan-200/65">
            DIGITAL EXPERIENCE
          </span>

          <span className="h-px w-8 bg-cyan-300/70" />
        </div>

        {/* LOGO */}
        <div
          className={`relative transition-all duration-[1100ms] ease-out ${
            ready
              ? "translate-y-0 scale-100 skew-x-0 opacity-100"
              : "translate-y-12 scale-90 -skew-x-6 opacity-0"
          }`}
        >
          <h1 className="flex flex-col items-center font-black uppercase leading-[0.72] tracking-[-0.105em]">
            <span className="intro-title-glow text-[clamp(5.5rem,18vw,15rem)] italic text-white">
              ELJAY
            </span>

            <span className="mt-5 bg-gradient-to-r from-blue-400 via-cyan-200 to-blue-400 bg-clip-text text-[clamp(2.5rem,8vw,6.5rem)] font-light tracking-[0.32em] text-transparent">
              POTFOLIO
            </span>
          </h1>

          <div className="mx-auto mt-10 h-[2px] w-[75%] overflow-hidden bg-blue-300/10">
            <div className="intro-underline h-full w-full origin-left bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />
          </div>
        </div>

        {/* ENTER */}
        <button
          type="button"
          onClick={handleEnter}
          disabled={entering || !musicReady}
          className={`group relative mt-16 flex items-center gap-5 border border-cyan-200/35 bg-blue-500/[0.07] px-9 py-4 transition-all duration-700 hover:border-cyan-200 hover:bg-cyan-300/10 hover:shadow-[0_0_35px_rgba(34,211,238,0.2)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300 disabled:cursor-wait disabled:opacity-60 ${
            ready ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0"
          }`}
        >
          <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-cyan-300/10 to-transparent transition-transform duration-700 group-hover:translate-x-full" />

          <span className="relative text-[10px] font-bold tracking-[0.35em] text-blue-50">
            {entering
              ? "ENTERING"
              : !musicReady
              ? "LOADING EXPERIENCE"
              : "ENTER"}
          </span>

          <span className="relative text-lg text-cyan-300 transition-transform duration-300 group-hover:translate-x-2">
            →
          </span>
        </button>
      </div>

      {/* FOOTER */}
      <div className="absolute bottom-7 left-7 right-7 flex items-center justify-between sm:left-12 sm:right-12">
        <span className="font-mono text-[8px] tracking-[0.2em] text-slate-600">
          © 2026 ELJAY STUDIO
        </span>

        <span className="font-mono text-[8px] tracking-[0.2em] text-slate-600">
          EST. 2026
        </span>
      </div>

      {/* PRE-ENTRY NOTICE */}
      {showNotice && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center overflow-y-auto bg-[#020611]/90 px-4 py-8 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="entry-notice-title"
        >
          <div className="relative my-auto w-full max-w-xl animate-[certificateReveal_400ms_ease_both] border border-cyan-300/25 bg-[#081326] p-6 shadow-[0_0_70px_rgba(0,130,255,0.12)] sm:p-9">
            <div className="absolute left-0 top-0 h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent" />

            <div className="mb-6 flex items-center gap-3">
              <span className="h-px w-8 bg-cyan-300" />
              <span className="font-mono text-[9px] tracking-[0.3em] text-cyan-200/70">
                BEFORE YOU PROCEED
              </span>
            </div>

            <h2
              id="entry-notice-title"
              className="text-2xl font-bold tracking-wide text-white sm:text-3xl"
            >
              A BETTER EXPERIENCE
            </h2>

            {/* AUDIO NOTICE */}
            <div className="mt-7 border border-cyan-300/20 bg-cyan-300/[0.04] p-5">
              <div className="flex items-center gap-3">
                <span className="text-xl text-cyan-200">♫</span>
                <h3 className="text-xs font-bold tracking-[0.2em] text-cyan-100">
                  AUDIO RECOMMENDED
                </h3>
              </div>

              <p className="mt-3 text-sm leading-7 text-slate-400">
                This portfolio features background music, sound effects, and
                cinematic transitions. For the intended experience, headphones
                and enabled audio are recommended.
              </p>

              <p className="mt-3 text-[10px] tracking-wider text-cyan-200/60">
                {audioOff
                  ? "AUDIO IS CURRENTLY MUTED OR DISABLED."
                  : "YOUR AUDIO SETTINGS ARE CURRENTLY ENABLED."}
              </p>
            </div>

            {/* COPYRIGHT NOTICE */}
            <div className="mt-5 border border-blue-200/10 bg-blue-300/[0.025] p-5">
              <div className="flex items-center gap-3">
                <span className="text-lg text-blue-200/70">©</span>
                <h3 className="text-xs font-bold tracking-[0.2em] text-slate-200">
                  THIRD-PARTY MEDIA NOTICE
                </h3>
              </div>

              <p className="mt-3 text-xs leading-6 text-slate-400">
                Certain videos, music, and other media featured in this
                portfolio are third-party materials and are not owned or created
                by ELJAY STUDIO. All rights remain with their respective owners.
                They are included for presentation and demonstration purposes
                only. No ownership or endorsement is claimed.
              </p>

              <p className="mt-3 text-[10px] leading-5 text-slate-500">
                If you are a rights holder and have concerns about any material
                displayed here, please contact the portfolio owner for review or
                removal.
              </p>
            </div>

            {/* ACTIONS */}
            <div className="mt-7 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => handleContinue(true)}
                className="flex w-full items-center justify-center gap-3 border border-cyan-300/50 bg-cyan-300/10 px-5 py-4 text-[10px] font-bold tracking-[0.2em] text-cyan-100 transition-all hover:border-cyan-200 hover:bg-cyan-300/20 hover:shadow-[0_0_25px_rgba(34,211,238,0.12)]"
              >
                ♫ ENABLE AUDIO & CONTINUE
                <span>→</span>
              </button>

              <button
                type="button"
                onClick={() => handleContinue(false)}
                className="w-full border border-blue-200/15 px-5 py-3 text-[9px] font-semibold tracking-[0.2em] text-slate-400 transition-colors hover:border-blue-200/40 hover:text-white"
              >
                CONTINUE MUTED
              </button>

              <button
                type="button"
                onClick={() => setShowNotice(false)}
                className="mt-1 text-[9px] tracking-[0.2em] text-slate-600 transition-colors hover:text-slate-300"
              >
                ← BACK TO TITLE SCREEN
              </button>
            </div>

            <div className="pointer-events-none absolute bottom-0 right-0 h-8 w-8 border-b border-r border-cyan-300/30" />
          </div>
        </div>
      )}
    </main>
  );
}
