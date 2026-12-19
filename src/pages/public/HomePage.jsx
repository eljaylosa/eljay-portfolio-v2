import { useEffect } from "react";

import { useExperience } from "../../contexts/ExperienceContext";
import usePortfolioData from "../../hooks/usePortfolioData";

import CinematicIntro from "../../components/experience/CinematicIntro";
import MainMenu from "../../components/experience/MainMenu";
import ExperienceBackground from "../../components/experience/ExperienceBackground";
import VisitorIdentity from "../../components/experience/VisitorIdentity";

import ProfileScreen from "./screens/ProfileScreen";
import ProjectsScreen from "./screens/ProjectsScreen";
import SkillsScreen from "./screens/SkillsScreen";
import ExperienceScreen from "./screens/ExperienceScreen";
import EducationScreen from "./screens/EducationScreen";
import CertificatesScreen from "./screens/CertificatesScreen";
import ContactScreen from "./screens/ContactScreen";

import {
  trackPageView,
  startSessionHeartbeat,
} from "../../services/visitorTracking";

import "../../components/experience/experience.css";

const SCREEN_COMPONENTS = {
  profile: ProfileScreen,
  projects: ProjectsScreen,
  skills: SkillsScreen,
  experience: ExperienceScreen,
  education: EducationScreen,
  certificates: CertificatesScreen,
  contact: ContactScreen,
};

const SCREEN_VIDEOS = {
  profile: "/videos/sections/profile.mp4",
  projects: "/videos/sections/projects.mp4",
  skills: "/videos/sections/skills.mp4",
  experience: "/videos/sections/experience.mp4",
  education: "/videos/sections/education.mp4",
  certificates: "/videos/sections/certificates.mp4",
  contact: "/videos/sections/contact.mp4",
};

function ScreenTransition({ phase, direction }) {
  const isCovering = phase === "covering";
  const isRevealing = phase === "revealing";

  const pieces = [
    { points: "50,50 0,0 28,0", className: "glass-piece piece-1" },
    { points: "50,50 28,0 55,0", className: "glass-piece piece-2" },
    { points: "50,50 55,0 100,0", className: "glass-piece piece-3" },
    { points: "50,50 100,0 100,35", className: "glass-piece piece-4" },
    { points: "50,50 100,35 100,75", className: "glass-piece piece-5" },
    { points: "50,50 100,75 100,100", className: "glass-piece piece-6" },
    { points: "50,50 100,100 58,100", className: "glass-piece piece-7" },
    { points: "50,50 58,100 20,100", className: "glass-piece piece-8" },
    { points: "50,50 20,100 0,100", className: "glass-piece piece-9" },
    { points: "50,50 0,100 0,55", className: "glass-piece piece-10" },
    { points: "50,50 0,55 0,0", className: "glass-piece piece-11" },
    { points: "50,50 0,0 50,0", className: "glass-piece piece-12" },
  ];

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[100] overflow-hidden transition-opacity duration-100 ${
        isCovering
          ? "glass-transition glass-covering opacity-100 visible"
          : isRevealing
          ? "glass-transition glass-revealing opacity-100 visible"
          : "glass-transition glass-idle opacity-0 invisible"
      }`}
    >
      <div className="glass-dark-layer absolute inset-0 bg-[#020817]" />

      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="glassBlue" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0B2854" />
            <stop offset="55%" stopColor="#06152D" />
            <stop offset="100%" stopColor="#020817" />
          </linearGradient>

          <filter id="glassGlow">
            <feGaussianBlur stdDeviation="0.8" />
          </filter>
        </defs>

        {pieces.map((piece) => (
          <polygon
            key={piece.className}
            points={piece.points}
            fill="url(#glassBlue)"
            stroke="rgba(110,210,255,0.65)"
            strokeWidth="0.13"
            className={piece.className}
          />
        ))}

        <g
          className="glass-cracks"
          fill="none"
          stroke="#8DEBFF"
          strokeWidth="0.16"
          strokeLinecap="round"
          filter="url(#glassGlow)"
        >
          <path d="M50 50 L43 37 L35 30 L38 17" />
          <path d="M50 50 L62 39 L70 27 L83 22" />
          <path d="M50 50 L65 55 L77 52 L91 60" />
          <path d="M50 50 L58 67 L56 80 L68 94" />
          <path d="M50 50 L38 64 L27 72 L17 89" />
          <path d="M50 50 L34 47 L21 39 L7 42" />
          <path d="M43 37 L31 35 L25 25" />
          <path d="M62 39 L65 23 L76 12" />
          <path d="M65 55 L82 67 L94 68" />
          <path d="M38 64 L35 82 L24 94" />
        </g>

        <g
          className="glass-highlights"
          fill="none"
          stroke="#DDF8FF"
          strokeWidth="0.22"
        >
          <path d="M50 50 L43 37 L35 30" />
          <path d="M50 50 L62 39 L70 27" />
          <path d="M50 50 L65 55 L77 52" />
          <path d="M50 50 L38 64 L27 72" />
        </g>
      </svg>

      <div className="glass-impact absolute inset-0 bg-cyan-100" />

      <div className="glass-impact-glow absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-300/30 blur-[90px]" />

      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_25%,rgba(0,5,18,0.55)_100%)]" />
    </div>
  );
}

export default function HomePage() {
  const {
    introCompleted,
    activeScreen,
    returnToMenu,
    transitionPhase,
    transitionDirection,
    transitioning,
  } = useExperience();

  const portfolio = usePortfolioData();

  // Initialize visitor tracking once when the portfolio mounts.
  useEffect(() => {
    trackPageView();

    const stopHeartbeat = startSessionHeartbeat();

    return () => {
      stopHeartbeat();
    };
  }, []);

  // Handle Escape navigation.
  useEffect(() => {
    function handleEscape(event) {
      if (
        event.key === "Escape" &&
        introCompleted &&
        activeScreen !== "menu" &&
        !transitioning
      ) {
        returnToMenu();
      }
    }

    window.addEventListener("keydown", handleEscape);

    return () => {
      window.removeEventListener("keydown", handleEscape);
    };
  }, [introCompleted, activeScreen, returnToMenu, transitioning]);

  const ActiveScreen = SCREEN_COMPONENTS[activeScreen];

  const stageTransition =
    transitionPhase === "covering"
      ? transitionDirection === "enter"
        ? "scale-[1.075] blur-[5px] opacity-60"
        : "scale-[0.92] blur-[3px] opacity-50"
      : "scale-100 blur-0 opacity-100";

  return (
    <div className="relative min-h-[100svh] w-full overflow-x-hidden bg-[#050B18] text-white">
      <ExperienceBackground />

      <div
        className={`relative z-10 min-h-screen w-full transform-gpu transition-[transform,filter,opacity] duration-[550ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${stageTransition}`}
      >
        {!introCompleted ? (
          <CinematicIntro musicReady={!portfolio.loading} />
        ) : activeScreen === "menu" ? (
          <MainMenu />
        ) : ActiveScreen ? (
          <ActiveScreen
            profile={portfolio.profile}
            characters={portfolio.characters}
            socialLinks={portfolio.socialLinks}
            projects={portfolio.projects}
            getProjectImage={portfolio.getProjectImage}
            skills={portfolio.skills}
            groupedSkills={portfolio.groupedSkills}
            experiences={portfolio.experiences}
            education={portfolio.education}
            certificates={portfolio.certificates}
            loading={portfolio.loading}
            backgroundVideo={SCREEN_VIDEOS[activeScreen]}
          />
        ) : (
          <MainMenu />
        )}
      </div>

      <ScreenTransition
        phase={transitionPhase}
        direction={transitionDirection}
      />

      {portfolio.error && introCompleted && (
        <div
          className="fixed bottom-5 right-5 z-[110] max-w-sm border border-amber-400/20 bg-[#0A1427]/95 px-5 py-4 text-xs leading-6 text-amber-200 shadow-xl backdrop-blur-xl"
          role="status"
        >
          {portfolio.error}
        </div>
      )}
    </div>
  );
}
