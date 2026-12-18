import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  getAudioSettings,
  playMusic,
  playSfx,
  setAudioSettings,
  stopMusic,
} from "../services/experienceAudio";

import { trackPortfolioEvent } from "../services/visitorTracking";

const ExperienceContext = createContext(null);

const TRANSITION_COVER_DURATION = 320;
const TRANSITION_REVEAL_DURATION = 480;

export const EXPERIENCE_SCREENS = [
  { id: "profile", label: "PROFILE", number: "01" },
  { id: "projects", label: "PROJECTS", number: "02" },
  { id: "skills", label: "SKILLS", number: "03" },
  { id: "experience", label: "EXPERIENCE", number: "04" },
  { id: "education", label: "EDUCATION", number: "05" },
  { id: "certificates", label: "CERTIFICATES", number: "06" },
  { id: "contact", label: "CONTACT", number: "07" },
];

export function ExperienceProvider({ children }) {
  const [introCompleted, setIntroCompleted] = useState(false);
  const [activeScreen, setActiveScreen] = useState("menu");
  const [selectedIndex, setSelectedIndex] = useState(0);

  const [transitionPhase, setTransitionPhase] = useState("idle");
  const [transitionDirection, setTransitionDirection] = useState("enter");

  const transitionTimers = useRef([]);
  const transitionLock = useRef(false);

  const [audioSettings, setAudioSettingsState] = useState(() => {
    try {
      const saved = JSON.parse(
        localStorage.getItem("eljay-audio-settings") || "{}"
      );

      const settings = {
        musicVolume: saved.musicVolume ?? 0.35,
        sfxVolume: saved.sfxVolume ?? 0.65,
        muted: saved.muted ?? false,
      };

      setAudioSettings(settings);

      return settings;
    } catch {
      return getAudioSettings();
    }
  });

  const clearTransitionTimers = useCallback(() => {
    transitionTimers.current.forEach((timer) => clearTimeout(timer));
    transitionTimers.current = [];
  }, []);

  useEffect(() => {
    return () => {
      clearTransitionTimers();
      transitionLock.current = false;
    };
  }, [clearTransitionTimers]);

  const updateAudioSettings = useCallback((updates) => {
    setAudioSettingsState((current) => {
      const next = { ...current, ...updates };

      setAudioSettings(next);

      try {
        localStorage.setItem("eljay-audio-settings", JSON.stringify(next));
      } catch {
        // Settings remain available for the current session.
      }

      return next;
    });
  }, []);

  // ENTER CINEMATIC INTRO
  const enterExperience = useCallback(() => {
    if (transitionLock.current) return;

    transitionLock.current = true;
    clearTransitionTimers();

    setTransitionDirection("enter");
    setTransitionPhase("covering");

    // Play the selected track from the Admin Music Library.
    playMusic("menu", 1000);

    const coverTimer = window.setTimeout(() => {
      setIntroCompleted(true);
      setTransitionPhase("revealing");

      const revealTimer = window.setTimeout(() => {
        setTransitionPhase("idle");
        transitionLock.current = false;
        transitionTimers.current = [];
      }, TRANSITION_REVEAL_DURATION);

      transitionTimers.current.push(revealTimer);
    }, TRANSITION_COVER_DURATION);

    transitionTimers.current.push(coverTimer);
  }, [clearTransitionTimers]);

  // SHARED SECTION TRANSITION
  const startTransition = useCallback(
    (screenId, direction) => {
      if (transitionLock.current) return;
      if (screenId === activeScreen) return;

      const isValidScreen =
        screenId === "menu" ||
        EXPERIENCE_SCREENS.some((screen) => screen.id === screenId);

      if (!isValidScreen) return;

      transitionLock.current = true;
      clearTransitionTimers();

      setTransitionDirection(direction);
      setTransitionPhase("covering");

      const coverTimer = setTimeout(() => {
        setActiveScreen(screenId);

        // Track only when an actual portfolio section is opened.
        // Menu navigation and hover selections are not counted.
        if (screenId !== "menu") {
          trackPortfolioEvent("section_view", screenId, {
            section: screenId,
          });
        }

        setTransitionPhase("revealing");

        const revealTimer = setTimeout(() => {
          setTransitionPhase("idle");
          transitionLock.current = false;
          transitionTimers.current = [];
        }, TRANSITION_REVEAL_DURATION);

        transitionTimers.current.push(revealTimer);
      }, TRANSITION_COVER_DURATION);

      transitionTimers.current.push(coverTimer);
    },
    [activeScreen, clearTransitionTimers]
  );

  // OPEN PORTFOLIO SECTION
  const openScreen = useCallback(
    (screenId) => {
      if (transitionLock.current) return;

      const index = EXPERIENCE_SCREENS.findIndex(
        (screen) => screen.id === screenId
      );

      if (index === -1 || activeScreen === screenId) return;

      setSelectedIndex(index);

      playSfx("confirm");
      playSfx("transition");

      // Music continues playing while navigating sections.
      startTransition(screenId, "enter");
    },
    [activeScreen, startTransition]
  );

  // RETURN TO MAIN MENU
  const returnToMenu = useCallback(() => {
    if (transitionLock.current || activeScreen === "menu") return;

    playSfx("back");
    playSfx("transition");

    // Keep the currently selected track playing.
    startTransition("menu", "exit");
  }, [activeScreen, startTransition]);

  // RETURN TO CINEMATIC TITLE SCREEN
  const returnToTitle = useCallback(() => {
    if (transitionLock.current || !introCompleted) return;

    transitionLock.current = true;
    clearTransitionTimers();

    playSfx("back");
    playSfx("transition");

    setTransitionDirection("exit");
    setTransitionPhase("covering");

    const coverTimer = setTimeout(() => {
      stopMusic();

      setActiveScreen("menu");
      setIntroCompleted(false);

      setTransitionPhase("revealing");

      const revealTimer = setTimeout(() => {
        setTransitionPhase("idle");
        transitionLock.current = false;
        transitionTimers.current = [];
      }, TRANSITION_REVEAL_DURATION);

      transitionTimers.current.push(revealTimer);
    }, TRANSITION_COVER_DURATION);

    transitionTimers.current.push(coverTimer);
  }, [introCompleted, clearTransitionTimers]);

  // KEYBOARD MENU NAVIGATION
  const moveSelection = useCallback((direction) => {
    if (transitionLock.current) return;

    setSelectedIndex((current) => {
      const total = EXPERIENCE_SCREENS.length;
      const next = (current + direction + total) % total;

      if (next !== current) {
        playSfx("hover");
      }

      return next;
    });
  }, []);

  const selectedScreen = EXPERIENCE_SCREENS[selectedIndex];

  return (
    <ExperienceContext.Provider
      value={{
        introCompleted,
        activeScreen,
        selectedIndex,
        selectedScreen,
        enterExperience,
        openScreen,
        returnToMenu,
        returnToTitle,
        moveSelection,
        screens: EXPERIENCE_SCREENS,
        audioSettings,
        updateAudioSettings,
        transitionPhase,
        transitionDirection,
        transitioning: transitionPhase !== "idle",
      }}
    >
      {children}
    </ExperienceContext.Provider>
  );
}

export function useExperience() {
  const context = useContext(ExperienceContext);

  if (!context) {
    throw new Error("useExperience must be used inside ExperienceProvider.");
  }

  return context;
}
