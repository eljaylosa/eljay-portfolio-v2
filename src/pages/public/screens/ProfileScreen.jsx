import { useEffect, useMemo, useState } from "react";
import ScreenFrame from "../../../components/experience/ScreenFrame";

const TABS = [
  { id: "overview", label: "OVERVIEW", number: "01" },
  { id: "story", label: "STORY", number: "02" },
  { id: "personality", label: "PERSONALITY", number: "03" },
  { id: "memories", label: "MEMORIES", number: "04" },
];

const STAGE_INFO = {
  younger: {
    label: "YOUNGER SELF",
    subtitle: "THE BEGINNING",
    number: "01",
    accent: "childhood",
  },
  present: {
    label: "PRESENT SELF",
    subtitle: "THE PERSON I AM",
    number: "02",
    accent: "present",
  },
  future: {
    label: "FUTURE SELF",
    subtitle: "THE PERSON I WILL BECOME",
    number: "03",
    accent: "future",
  },
};

function CharacterLoading() {
  return (
    <div className="min-h-[650px] animate-pulse bg-[#071b36] p-6">
      <div className="mb-8 h-8 w-48 bg-cyan-200/10" />
      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <div className="h-[500px] bg-cyan-200/[0.05]" />
        <div className="h-[580px] bg-cyan-200/[0.05]" />
      </div>
    </div>
  );
}

function CharacterTabContent({ activeTab, character }) {
  const name = character.character_name || "Unknown";
  const tagline =
    character.tagline || "Every version of me is part of the same story.";
  const stage = STAGE_INFO[character.life_stage];

  const content = {
    story: {
      label: "02 / PERSONAL HISTORY",
      title: (
        <>
          THE STORY
          <br />
          <span>BEHIND THIS CHAPTER.</span>
        </>
      ),
      body:
        character.biography ||
        "This chapter of the story has not been written yet.",
      footer: stage?.subtitle || "PERSONAL HISTORY",
    },
    personality: {
      label: "03 / CHARACTER TRAITS",
      title: (
        <>
          WHAT MAKES
          <br />
          <span>THIS VERSION.</span>
        </>
      ),
      body:
        character.personality || "Personality details have not been added yet.",
      footer: "CHARACTER TAGLINE",
    },
    memories: {
      label: "04 / PERSONAL ARCHIVE",
      title: (
        <>
          MOMENTS WORTH
          <br />
          <span>REMEMBERING.</span>
        </>
      ),
      body:
        character.memories ||
        "No memories have been added to this character's archive yet.",
      footer: "A COLLECTION OF MOMENTS",
    },
  };

  if (activeTab !== "overview") {
    const item = content[activeTab];

    return (
      <div key={activeTab} className="p3-profile-tab">
        <p className="p3-label">{item.label}</p>

        <h3 className="p3-content-title mt-5 text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">
          {item.title}
        </h3>

        <p className="mt-7 whitespace-pre-line text-sm leading-8 text-[#d4e8ff]/75">
          {item.body}
        </p>

        <div className="mt-9 border-l-2 border-cyan-300/70 pl-5">
          <p className="text-[9px] font-bold tracking-[0.25em] text-cyan-200">
            {item.footer}
          </p>

          {activeTab === "personality" && (
            <p className="mt-3 text-base font-semibold leading-7 text-white">
              {tagline}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div key="overview" className="p3-profile-tab">
      <p className="p3-label">01 / CHARACTER INFORMATION</p>

      <h3 className="p3-content-title mt-5 text-3xl font-black uppercase leading-[0.95] tracking-tight text-white sm:text-4xl">
        CHARACTER
        <br />
        <span>OVERVIEW.</span>
      </h3>

      <p className="mt-5 max-w-md text-sm leading-7 text-[#d4e8ff]/65">
        {tagline}
      </p>

      <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-7 border-y border-white/10 py-7">
        <div>
          <p className="p3-label">NAME</p>
          <p className="mt-2 break-words text-sm font-semibold text-white">
            {name}
          </p>
        </div>

        <div>
          <p className="p3-label">LIFE STAGE</p>
          <p className="mt-2 text-sm font-semibold text-cyan-200">
            {stage?.label || "CHARACTER"}
          </p>
        </div>

        <div>
          <p className="p3-label">AGE / ERA</p>
          <p className="mt-2 text-sm font-semibold text-white">
            {character.age_label || "Not specified"}
          </p>
        </div>

        <div>
          <p className="p3-label">ARCHIVE ID</p>
          <p className="mt-2 text-sm font-semibold text-white">
            EJS-{stage?.number || "00"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function ProfileScreen({ profile, characters = [], loading }) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [activeImage, setActiveImage] = useState("");

  const characterList = useMemo(() => {
    const stageOrder = { younger: 0, present: 1, future: 2 };

    return [...characters]
      .filter((character) => character.is_visible === true)
      .sort((a, b) => {
        const difference =
          (stageOrder[a.life_stage] ?? 99) - (stageOrder[b.life_stage] ?? 99);

        return (
          difference || (a.display_order ?? 999) - (b.display_order ?? 999)
        );
      });
  }, [characters]);

  const selectedCharacter =
    characterList.find((character) => character.id === selectedId) ||
    characterList[0] ||
    null;

  useEffect(() => {
    if (!characterList.length) {
      setSelectedId(null);
      return;
    }

    if (!characterList.some((character) => character.id === selectedId)) {
      setSelectedId(characterList[0].id);
    }
  }, [characterList, selectedId]);

  const gallery = useMemo(() => {
    if (!selectedCharacter) return [];

    const images = [
      selectedCharacter.portrait_url,
      ...(Array.isArray(selectedCharacter.gallery_urls)
        ? selectedCharacter.gallery_urls
        : []),
    ].filter(Boolean);

    return [...new Set(images)];
  }, [selectedCharacter]);

  useEffect(() => {
    setActiveImage(gallery[0] || "");
    setActiveTab("overview");
  }, [selectedCharacter?.id]);

  const stageInfo = selectedCharacter
    ? STAGE_INFO[selectedCharacter.life_stage] || {
        label: "CHARACTER",
        subtitle: "CHARACTER ARCHIVE",
        number: "00",
      }
    : null;

  const fullName = selectedCharacter?.character_name || "Unknown";

  const selectedIndex = characterList.findIndex(
    (character) => character.id === selectedCharacter?.id
  );

  const navigateCharacter = (direction) => {
    if (!characterList.length || selectedIndex < 0) return;

    const nextIndex =
      (selectedIndex + direction + characterList.length) % characterList.length;

    setSelectedId(characterList[nextIndex].id);
  };

  const selectCharacter = (character) => {
    if (character.id === selectedId) return;
    setSelectedId(character.id);
  };

  return (
    <ScreenFrame number="01" backgroundVideo="/videos/sections/profile.mp4">
      <style>{`
        @keyframes p3Enter {
          from {
            opacity: 0;
            transform: translateY(24px) scale(.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes p3Float {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-12px);
          }
        }

        @keyframes p3Water {
          0%, 100% {
            transform: scale(1);
            opacity: .35;
          }
          50% {
            transform: scale(1.12);
            opacity: .7;
          }
        }

        @keyframes p3Shine {
          0% {
            transform: translateX(-120%) skewX(-18deg);
          }
          100% {
            transform: translateX(220%) skewX(-18deg);
          }
        }

        @keyframes p3Ripple {
          0% {
            transform: scale(.75);
            opacity: .65;
          }
          100% {
            transform: scale(1.5);
            opacity: 0;
          }
        }

        .p3-profile-enter {
          animation: p3Enter .65s cubic-bezier(.2,.7,.2,1) both;
        }

        .p3-float {
          animation: p3Float 7s ease-in-out infinite;
        }

        .p3-water {
          animation: p3Water 7s ease-in-out infinite;
        }

        .p3-profile-tab {
          animation: p3Enter .35s ease-out both;
        }

        .p3-label {
          color: rgba(160, 211, 255, .55);
          font-size: 9px;
          font-weight: 800;
          letter-spacing: .23em;
        }

        .p3-content-title span {
          color: #74dfff;
        }

        .p3-roster-item {
          position: relative;
          transition:
            transform .3s ease,
            color .3s ease,
            background .3s ease;
        }

        .p3-roster-item:hover {
          transform: translateX(7px);
        }

        .p3-roster-item[aria-pressed="true"] {
          transform: translateX(12px);
        }

        .p3-roster-item[aria-pressed="true"]::before {
          content: "";
          position: absolute;
          left: -13px;
          top: 0;
          bottom: 0;
          width: 4px;
          background: #76e4ff;
          box-shadow: 0 0 15px rgba(91, 220, 255, .8);
        }

        .p3-tab {
          position: relative;
          transition: color .25s ease;
        }

        .p3-tab::after {
          content: "";
          position: absolute;
          left: 0;
          bottom: 0;
          width: 0;
          height: 3px;
          background: #75e4ff;
          box-shadow: 0 0 12px rgba(117, 228, 255, .7);
          transition: width .3s ease;
        }

        .p3-tab[aria-selected="true"]::after {
          width: 100%;
        }

        .p3-portrait-shine::after {
          content: "";
          position: absolute;
          top: -20%;
          left: 0;
          width: 35%;
          height: 150%;
          background: linear-gradient(
            90deg,
            transparent,
            rgba(190, 242, 255, .08),
            transparent
          );
          animation: p3Shine 9s ease-in-out infinite;
          pointer-events: none;
        }

        .p3-roster-item:focus-visible,
        .p3-tab:focus-visible,
        .p3-gallery-button:focus-visible {
          outline: 2px solid #75e4ff;
          outline-offset: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
          .p3-profile-enter,
          .p3-float,
          .p3-water,
          .p3-profile-tab {
            animation: none !important;
          }

          .p3-roster-item,
          .p3-tab,
          .p3-tab::after {
            transition: none !important;
          }

          .p3-portrait-shine::after {
            animation: none !important;
          }
        }
      `}</style>

      {loading ? (
        <CharacterLoading />
      ) : (
        <main className="relative isolate overflow-hidden border border-[#9bdfff]/20 bg-[#04152d] text-white">
          {/* ATMOSPHERE */}
          <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(125deg,#09294c_0%,#061b37_36%,#031027_75%,#020b1b_100%)]" />

          <div className="pointer-events-none absolute -right-40 -top-40 h-[650px] w-[650px] rounded-full bg-cyan-400/[0.08] blur-[130px]" />

          <div className="pointer-events-none absolute -bottom-60 left-0 h-[600px] w-[600px] rounded-full bg-blue-500/[0.12] blur-[130px]" />

          <div
            className="pointer-events-none absolute inset-0 opacity-[0.08]"
            style={{
              backgroundImage:
                "radial-gradient(rgba(173,232,255,.8) .7px, transparent .7px)",
              backgroundSize: "22px 22px",
            }}
          />

          {/* HEADER */}
          <header className="relative z-30 flex flex-wrap items-center justify-between gap-3 border-b border-cyan-100/15 bg-[#061a32]/60 px-5 py-4 backdrop-blur-md sm:px-8">
            <div className="flex items-center gap-3">
              <span className="h-2 w-2 rotate-45 bg-cyan-300 shadow-[0_0_12px_#67e8f9]" />

              <span className="text-[9px] font-black tracking-[0.28em] text-white">
                ELJAY STUDIO
              </span>

              <span className="text-cyan-100/20">/</span>

              <span className="text-[9px] tracking-[0.2em] text-cyan-100/50">
                CHARACTER SELECT
              </span>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden text-[8px] tracking-[0.2em] text-cyan-100/40 sm:block">
                IDENTITY ARCHIVE
              </span>

              <span className="border border-cyan-100/20 px-3 py-1.5 font-mono text-[9px] text-cyan-200/80">
                EJS / 001
              </span>
            </div>
          </header>

          {selectedCharacter ? (
            <>
              {/* MAIN CHARACTER SELECTION */}
              <section className="relative grid min-h-[650px] lg:grid-cols-[260px_minmax(0,1fr)]">
                {/* LEFT CHARACTER ROSTER */}
                <aside className="relative z-20 border-b border-cyan-100/15 bg-[#03152c]/75 px-5 py-6 backdrop-blur-sm lg:border-b-0 lg:border-r lg:px-6 lg:py-9">
                  <div className="mb-8">
                    <p className="text-[9px] font-black tracking-[0.3em] text-cyan-300">
                      PERSONA SELECT
                    </p>

                    <h2 className="mt-3 text-2xl font-black uppercase leading-[0.95] tracking-tight text-white">
                      WHO
                      <br />
                      AM I?
                    </h2>

                    <p className="mt-3 text-[9px] leading-5 tracking-wider text-blue-100/40">
                      SELECT A CHAPTER
                      <br />
                      OF MY LIFE.
                    </p>
                  </div>

                  <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-[8px] font-bold tracking-[0.2em] text-blue-100/40">
                      CHARACTER LIST
                    </span>

                    <span className="font-mono text-[9px] text-cyan-200/70">
                      {String(characterList.length).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
                    {characterList.map((character, index) => {
                      const info =
                        STAGE_INFO[character.life_stage] || STAGE_INFO.present;

                      const selected = character.id === selectedCharacter.id;

                      return (
                        <button
                          key={character.id}
                          type="button"
                          onClick={() => selectCharacter(character)}
                          aria-pressed={selected}
                          className={`p3-roster-item group flex min-w-[205px] items-center gap-3 border-b px-2 py-4 text-left lg:min-w-0 ${
                            selected
                              ? "border-cyan-200/30 bg-cyan-200/[0.09]"
                              : "border-white/[0.07] hover:bg-cyan-100/[0.04]"
                          }`}
                        >
                          <div className="relative h-[58px] w-[48px] shrink-0 overflow-hidden border border-cyan-100/20 bg-[#0a2a4b]">
                            {character.portrait_url ? (
                              <img
                                src={character.portrait_url}
                                alt=""
                                className={`h-full w-full object-cover object-top transition-all duration-500 ${
                                  selected
                                    ? "opacity-100"
                                    : "opacity-45 grayscale group-hover:opacity-90 group-hover:grayscale-0"
                                }`}
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center font-mono text-sm text-cyan-100/40">
                                {info.number}
                              </div>
                            )}

                            {selected && (
                              <div className="absolute inset-0 border border-cyan-200/60" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <span className="font-mono text-[9px] text-cyan-300/60">
                                {String(index + 1).padStart(2, "0")}
                              </span>

                              {selected && (
                                <span className="text-[7px] font-bold tracking-[0.2em] text-cyan-300">
                                  ACTIVE
                                </span>
                              )}
                            </div>

                            <p
                              className={`truncate text-[10px] font-black tracking-[0.1em] ${
                                selected
                                  ? "text-white"
                                  : "text-blue-100/50 group-hover:text-white"
                              }`}
                            >
                              {character.character_name || "UNKNOWN"}
                            </p>

                            <p className="mt-1 text-[8px] tracking-[0.15em] text-cyan-100/40">
                              {info.label}
                            </p>
                          </div>

                          <span
                            className={`text-lg transition-all ${
                              selected
                                ? "translate-x-0 text-cyan-300"
                                : "-translate-x-2 text-cyan-100/0 group-hover:translate-x-0 group-hover:text-cyan-100/50"
                            }`}
                          >
                            ›
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="mt-8 hidden border-t border-white/10 pt-5 lg:block">
                    <p className="text-[8px] tracking-[0.2em] text-blue-100/30">
                      LIFE IS A COLLECTION
                      <br />
                      OF DIFFERENT SELVES.
                    </p>
                  </div>
                </aside>

                {/* RIGHT CHARACTER SHOWCASE */}
                <div
                  key={selectedCharacter.id}
                  className="p3-profile-enter relative min-w-0 overflow-hidden"
                >
                  {/* Background geometry */}
                  <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(135deg,rgba(31,116,174,.12),transparent_45%,rgba(20,76,140,.12))]" />

                  <div className="pointer-events-none absolute -right-20 top-10 h-[450px] w-[450px] rounded-full border border-cyan-100/[0.08]" />

                  <div className="pointer-events-none absolute -right-5 top-24 h-[330px] w-[330px] rounded-full border border-cyan-100/[0.08]" />

                  <div className="pointer-events-none absolute right-20 top-40 h-[180px] w-[180px] rounded-full border border-cyan-100/[0.07]" />

                  <div className="pointer-events-none absolute right-20 top-40 h-[180px] w-[180px] rounded-full border border-cyan-100/[0.1] [animation:p3Ripple_7s_ease-out_infinite]" />

                  {/* Section label */}
                  <div className="relative z-10 flex items-center justify-between px-5 pt-6 sm:px-9">
                    <div>
                      <p className="text-[9px] font-bold tracking-[0.3em] text-cyan-300">
                        {stageInfo.subtitle}
                      </p>

                      <p className="mt-1 text-[8px] tracking-[0.2em] text-blue-100/35">
                        CHARACTER INFORMATION SYSTEM
                      </p>
                    </div>

                    <span className="font-mono text-[10px] text-cyan-100/50">
                      {stageInfo.number} / 03
                    </span>
                  </div>

                  {/* Portrait and character details */}
                  <div className="relative grid min-h-[550px] lg:grid-cols-[1fr_0.85fr]">
                    {/* CHARACTER ART */}
                    <div className="relative flex min-h-[440px] items-end justify-center overflow-hidden px-4 pt-8 lg:min-h-[600px]">
                      <div className="p3-water pointer-events-none absolute bottom-10 left-1/2 h-[340px] w-[340px] -translate-x-1/2 rounded-full bg-cyan-400/[0.10] blur-[90px]" />

                      <div className="pointer-events-none absolute bottom-8 left-1/2 h-[390px] w-[390px] -translate-x-1/2 rounded-full border border-cyan-100/[0.09]" />

                      <div className="pointer-events-none absolute bottom-14 left-1/2 h-[310px] w-[310px] -translate-x-1/2 rounded-full border border-cyan-100/[0.08]" />

                      <span className="pointer-events-none absolute left-4 top-3 select-none text-[150px] font-black leading-none tracking-tighter text-cyan-100/[0.045] sm:left-10 sm:text-[220px]">
                        {stageInfo.number}
                      </span>

                      <div className="p3-float p3-portrait-shine relative z-10 flex h-[440px] w-full max-w-[550px] items-end justify-center overflow-hidden sm:h-[530px] lg:h-[600px]">
                        {activeImage ? (
                          <img
                            src={activeImage}
                            alt={`${fullName} — ${stageInfo.label}`}
                            className="relative z-10 h-full w-full object-contain object-bottom drop-shadow-[0_10px_35px_rgba(0,0,0,.35)]"
                          />
                        ) : (
                          <div className="flex h-full items-center justify-center text-8xl font-black text-cyan-100/20">
                            ES
                          </div>
                        )}

                        <div className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-[#04152d]/75 via-transparent to-transparent" />
                      </div>

                      {/* Corner markers */}
                      <div className="pointer-events-none absolute left-5 top-5 h-8 w-8 border-l border-t border-cyan-200/50" />
                      <div className="pointer-events-none absolute right-5 top-5 h-8 w-8 border-r border-t border-cyan-200/50" />
                      <div className="pointer-events-none absolute bottom-5 left-5 h-8 w-8 border-b border-l border-cyan-200/50" />
                      <div className="pointer-events-none absolute bottom-5 right-5 h-8 w-8 border-b border-r border-cyan-200/50" />
                    </div>

                    {/* CHARACTER DETAILS */}
                    <div className="relative z-20 flex flex-col justify-center px-6 pb-8 pt-3 sm:px-10 lg:px-8 lg:py-12">
                      <div className="mb-6 flex items-center gap-3">
                        <span className="h-[2px] w-8 bg-cyan-300" />

                        <span className="text-[9px] font-bold tracking-[0.28em] text-cyan-200">
                          CHARACTER SELECTED
                        </span>
                      </div>

                      <p className="mb-3 text-[10px] font-bold tracking-[0.3em] text-cyan-100/50">
                        {stageInfo.label}
                      </p>

                      <h1 className="break-words text-5xl font-black uppercase leading-[0.83] tracking-[-0.07em] text-white sm:text-6xl xl:text-7xl">
                        {fullName}
                        <span className="text-cyan-300">.</span>
                      </h1>

                      <p className="mt-6 max-w-sm text-sm leading-7 text-blue-100/65">
                        {selectedCharacter.tagline ||
                          "Every chapter is part of who I am."}
                      </p>

                      <div className="mt-8 grid grid-cols-2 gap-5 border-y border-cyan-100/15 py-6">
                        <div>
                          <p className="p3-label">AGE / ERA</p>
                          <p className="mt-2 text-sm font-bold text-white">
                            {selectedCharacter.age_label || "UNKNOWN"}
                          </p>
                        </div>

                        <div>
                          <p className="p3-label">LIFE STAGE</p>
                          <p className="mt-2 text-sm font-bold text-cyan-200">
                            {stageInfo.label}
                          </p>
                        </div>
                      </div>

                      {/* Navigation */}
                      {characterList.length > 1 && (
                        <div className="mt-7 flex items-center justify-between">
                          <button
                            type="button"
                            onClick={() => navigateCharacter(-1)}
                            className="group flex items-center gap-3 text-[9px] font-bold tracking-[0.18em] text-blue-100/50 transition hover:text-cyan-200"
                          >
                            <span className="text-xl transition-transform group-hover:-translate-x-1">
                              ‹
                            </span>
                            PREVIOUS
                          </button>

                          <span className="font-mono text-[10px] text-cyan-200/70">
                            {String(selectedIndex + 1).padStart(2, "0")}
                            <span className="mx-2 text-white/20">/</span>
                            {String(characterList.length).padStart(2, "0")}
                          </span>

                          <button
                            type="button"
                            onClick={() => navigateCharacter(1)}
                            className="group flex items-center gap-3 text-[9px] font-bold tracking-[0.18em] text-blue-100/50 transition hover:text-cyan-200"
                          >
                            NEXT
                            <span className="text-xl transition-transform group-hover:translate-x-1">
                              ›
                            </span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* GALLERY */}
                  {gallery.length > 1 && (
                    <div className="relative z-20 flex flex-wrap items-center gap-3 border-t border-cyan-100/10 bg-[#061a32]/50 px-5 py-4 backdrop-blur-sm sm:px-9">
                      <span className="mr-2 text-[8px] font-bold tracking-[0.25em] text-cyan-100/50">
                        PHOTO ARCHIVE
                      </span>

                      {gallery.map((image, index) => (
                        <button
                          key={`${image}-${index}`}
                          type="button"
                          onClick={() => setActiveImage(image)}
                          aria-label={`View photo ${index + 1}`}
                          aria-pressed={activeImage === image}
                          className={`p3-gallery-button h-12 w-10 overflow-hidden border transition-all duration-300 ${
                            activeImage === image
                              ? "border-cyan-300 opacity-100 shadow-[0_0_12px_rgba(103,232,249,.25)]"
                              : "border-white/15 opacity-40 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={image}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </section>

              {/* CHARACTER INFORMATION */}
              <section className="relative border-t border-cyan-100/15 bg-[#03142b]/90">
                <div className="flex flex-wrap items-center justify-between gap-3 px-5 pt-7 sm:px-9">
                  <div>
                    <p className="text-[9px] font-bold tracking-[0.3em] text-cyan-300">
                      CHARACTER DATABASE
                    </p>

                    <p className="mt-2 text-xl font-black uppercase tracking-tight text-white sm:text-2xl">
                      GET TO KNOW THIS SELF.
                    </p>
                  </div>

                  <span className="font-mono text-[9px] text-blue-100/35">
                    EJS-{stageInfo.number}
                  </span>
                </div>

                {/* Tabs */}
                <div
                  role="tablist"
                  aria-label="Character information"
                  className="mt-7 flex overflow-x-auto border-b border-cyan-100/15 px-5 sm:px-9"
                >
                  {TABS.map((tab) => {
                    const selected = activeTab === tab.id;

                    return (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        id={`profile-tab-${tab.id}`}
                        aria-selected={selected}
                        aria-controls="profile-tab-panel"
                        onClick={() => setActiveTab(tab.id)}
                        className={`p3-tab shrink-0 px-4 py-4 text-[9px] font-bold tracking-[0.13em] transition-colors sm:px-6 ${
                          selected
                            ? "text-cyan-200"
                            : "text-blue-100/40 hover:text-white"
                        }`}
                      >
                        <span className="mr-2 text-[8px] opacity-40">
                          {tab.number}
                        </span>
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <div
                  id="profile-tab-panel"
                  role="tabpanel"
                  aria-labelledby={`profile-tab-${activeTab}`}
                  className="min-h-[330px] px-5 py-9 sm:px-10 sm:py-12"
                >
                  <div className="mx-auto max-w-3xl">
                    <CharacterTabContent
                      activeTab={activeTab}
                      character={selectedCharacter}
                    />
                  </div>
                </div>

                {/* Resume */}
                {selectedCharacter.life_stage === "present" &&
                  profile?.resume_url && (
                    <div className="border-t border-cyan-100/10 px-5 py-6 sm:px-9">
                      <div className="flex flex-wrap items-center justify-between gap-5">
                        <div>
                          <p className="p3-label">ADDITIONAL DOCUMENT</p>
                          <p className="mt-2 text-xs text-white/70">
                            Professional resume available
                          </p>
                        </div>

                        <a
                          href={profile.resume_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="border border-cyan-200/40 bg-cyan-200/[0.06] px-5 py-3 text-[9px] font-bold tracking-[0.18em] text-cyan-100 transition hover:border-cyan-200 hover:bg-cyan-200/15"
                        >
                          VIEW RESUME ↗
                        </a>
                      </div>
                    </div>
                  )}
              </section>
            </>
          ) : (
            <section className="relative flex min-h-[550px] flex-col items-center justify-center px-6 py-20 text-center">
              <p className="text-[9px] font-bold tracking-[0.35em] text-cyan-200">
                ELJAY STUDIO / LIFE ARCHIVE
              </p>

              <h1 className="mt-6 text-4xl font-black uppercase tracking-tight text-white sm:text-6xl">
                THE STORY
                <br />
                <span className="text-cyan-300">IS WAITING.</span>
              </h1>

              <p className="mt-6 max-w-md text-sm leading-7 text-blue-100/55">
                Character records have not been published yet. Check back soon
                to explore the different chapters of this life.
              </p>
            </section>
          )}

          {/* FOOTER */}
          <footer className="relative flex flex-wrap items-center justify-between gap-3 border-t border-cyan-100/15 bg-[#020d1e]/90 px-5 py-4 sm:px-8">
            <p className="text-[8px] tracking-[0.22em] text-blue-100/35">
              ELJAY STUDIO / CHARACTER SELECT
            </p>

            <div className="flex items-center gap-3">
              <span className="h-1.5 w-1.5 rotate-45 bg-cyan-300" />

              <p className="text-[8px] tracking-[0.2em] text-cyan-100/60">
                EVERY CHAPTER MATTERS.
              </p>
            </div>
          </footer>
        </main>
      )}
    </ScreenFrame>
  );
}
