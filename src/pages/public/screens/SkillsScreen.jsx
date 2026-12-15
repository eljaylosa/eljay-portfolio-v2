import { useMemo, useState } from "react";
import {
  Code2,
  CodeXml,
  Database,
  Palette,
  Terminal,
  Cpu,
  Network,
  X,
  Sparkles,
  Zap,
  CircleDot,
  Monitor,
  PanelsTopLeft,
  Globe,
  Layout,
  Server,
  Cloud,
  Smartphone,
  Laptop,
  Component,
  Blocks,
  Workflow,
  GitBranch,
  Package,
  ShieldCheck,
  Bug,
  FileJson,
  Brush,
  Paintbrush,
  PenTool,
  Image,
  Layers,
  Lightbulb,
  Atom,
  Wrench,
  Command,
  Layers3,
} from "lucide-react";
import ScreenFrame from "../../../components/experience/ScreenFrame";
import { getValue } from "../../../hooks/usePortfolioData";

const ICON_MAP = {
  code: Code2,
  "code-xml": CodeXml,
  terminal: Terminal,
  braces: Code2,
  "file-code": CodeXml,
  "file-json": FileJson,
  command: Command,
  bug: Bug,

  monitor: Monitor,
  "panels-top-left": PanelsTopLeft,
  globe: Globe,
  layout: Layout,
  smartphone: Smartphone,
  laptop: Laptop,
  component: Component,
  blocks: Blocks,

  server: Server,
  database: Database,
  network: Network,
  cloud: Cloud,
  workflow: Workflow,
  "git-branch": GitBranch,
  package: Package,
  "shield-check": ShieldCheck,

  palette: Palette,
  brush: Brush,
  paintbrush: Paintbrush,
  "pen-tool": PenTool,
  image: Image,
  layers: Layers,
  cpu: Cpu,
  zap: Zap,
  lightbulb: Lightbulb,
  atom: Atom,
  wrench: Wrench,
  sparkles: Sparkles,
  "layers-3": Layers3,
};

const categoryIcons = [Code2, Database, Terminal, Palette, Cpu, Network];

function getSkillData(skill) {
  const proficiency = getValue(skill, ["proficiency", "level"], null);

  const numericValue =
    proficiency !== null &&
    proficiency !== "" &&
    !Number.isNaN(Number(proficiency))
      ? Math.max(0, Math.min(100, Number(proficiency)))
      : null;

  const iconName = getValue(skill, ["icon"], null);

  return {
    name: getValue(skill, ["name", "title"], "Skill"),
    iconName,
    Icon: ICON_MAP[iconName] || Code2,
    proficiency: numericValue,
  };
}

function SkillOrb({ skill, index, selected, onClick }) {
  const data = getSkillData(skill);
  const SkillIcon = data.Icon;

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={`Inspect ${data.name}`}
      className="group/orb relative z-10 flex w-full flex-col items-center gap-3 text-center"
    >
      <div
        className={`relative flex h-[76px] w-[76px] items-center justify-center rounded-full transition-all duration-500 sm:h-[88px] sm:w-[88px] ${
          selected
            ? "scale-110 shadow-[0_0_35px_rgba(34,211,238,0.35)]"
            : "group-hover/orb:scale-110 group-hover/orb:shadow-[0_0_30px_rgba(34,211,238,0.25)]"
        }`}
        style={{
          background:
            data.proficiency !== null
              ? `conic-gradient(from -90deg, rgba(103,232,249,0.95) ${data.proficiency}%, rgba(51,65,85,0.4) ${data.proficiency}%)`
              : "conic-gradient(from -90deg, rgba(103,232,249,0.45), rgba(51,65,85,0.4))",
          padding: "2px",
        }}
      >
        <div className="absolute inset-[-5px] rounded-full border border-cyan-300/10 transition-all duration-500 group-hover/orb:inset-[-9px] group-hover/orb:border-cyan-300/30" />

        <div
          className={`relative flex h-full w-full items-center justify-center overflow-hidden rounded-full border ${
            selected
              ? "border-cyan-100/70 bg-[#102b48]"
              : "border-blue-200/20 bg-[#09172b] group-hover/orb:border-cyan-200/60 group-hover/orb:bg-[#102b48]"
          }`}
        >
          <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_35%_25%,rgba(103,232,249,0.18),transparent_60%)]" />

          <SkillIcon
            size={29}
            strokeWidth={1.5}
            className="relative text-cyan-100/90 sm:h-8 sm:w-8"
          />

          <span className="absolute bottom-2 font-mono text-[8px] text-cyan-100/50">
            {String(index + 1).padStart(2, "0")}
          </span>
        </div>

        <div className="pointer-events-none absolute left-[20%] top-[13%] h-2 w-5 rotate-[-35deg] rounded-full bg-white/20 blur-[2px]" />
      </div>

      <div className="max-w-[115px]">
        <p
          className={`break-words text-[11px] font-semibold tracking-wide transition-colors sm:text-xs ${
            selected
              ? "text-cyan-100"
              : "text-slate-300 group-hover/orb:text-white"
          }`}
        >
          {data.name}
        </p>

        <p className="mt-1 font-mono text-[8px] tracking-widest text-cyan-200/40">
          {data.proficiency !== null ? `${data.proficiency}%` : "NO DATA"}
        </p>
      </div>
    </button>
  );
}

function SkillBranch({ group, groupIndex, selectedSkill, onSelect }) {
  const skills = group.items ?? [];
  const CategoryIcon = categoryIcons[groupIndex % categoryIcons.length];

  return (
    <section className="relative overflow-hidden border border-blue-300/10 bg-[#071326]/75 px-4 py-7 sm:px-7 sm:py-9">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(34,211,238,0.09),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(125,211,252,0.3)_1px,transparent_1px),linear-gradient(90deg,rgba(125,211,252,0.3)_1px,transparent_1px)] [background-size:35px_35px]" />

      <div className="relative z-10 flex flex-col items-center">
        <span className="font-mono text-[8px] tracking-[0.3em] text-cyan-200/45">
          BRANCH / {String(groupIndex + 1).padStart(2, "0")}
        </span>

        <div className="relative mt-3 flex h-[66px] w-[66px] items-center justify-center rounded-full border border-cyan-200/60 bg-[#0c2944] text-cyan-100 shadow-[0_0_25px_rgba(34,211,238,0.2)]">
          <div className="absolute inset-[-7px] animate-pulse rounded-full border border-cyan-300/20" />
          <div className="absolute inset-[-13px] rounded-full border border-blue-300/10" />
          <CategoryIcon size={25} strokeWidth={1.4} />
        </div>

        <h2 className="mt-5 text-center text-lg font-bold tracking-[0.08em] text-white sm:text-xl">
          {group.name}
        </h2>

        <p className="mt-1 font-mono text-[8px] tracking-[0.2em] text-blue-200/40">
          {skills.length} ABILITY NODES
        </p>
      </div>

      <div className="relative mx-auto mt-7 h-10 w-px bg-gradient-to-b from-cyan-300/70 to-cyan-300/20">
        <div className="absolute -bottom-1 -left-[3px] h-[7px] w-[7px] rounded-full bg-cyan-200 shadow-[0_0_12px_rgba(103,232,249,0.8)]" />
      </div>

      <div className="relative mx-auto h-px w-[82%] bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent">
        <span className="absolute left-0 top-[-3px] h-[7px] w-[7px] rounded-full bg-cyan-300/50" />
        <span className="absolute right-0 top-[-3px] h-[7px] w-[7px] rounded-full bg-cyan-300/50" />
      </div>

      <div className="relative grid grid-cols-2 gap-x-3 gap-y-9 pt-8 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-12">
        {skills.map((skill, skillIndex) => (
          <div
            key={skill.id ?? skillIndex}
            className="relative flex justify-center"
          >
            <div className="absolute -top-8 left-1/2 h-8 w-px -translate-x-1/2 bg-gradient-to-b from-cyan-300/40 to-cyan-300/15" />

            <SkillOrb
              skill={skill}
              index={skillIndex}
              selected={selectedSkill?.id === skill.id}
              onClick={() => onSelect(skill, group)}
            />
          </div>
        ))}
      </div>

      <div className="pointer-events-none absolute left-0 top-0 h-10 w-10 border-l border-t border-cyan-300/20" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-10 w-10 border-b border-r border-cyan-300/20" />
    </section>
  );
}

function SkillDetail({ skill, group, onClose }) {
  const data = getSkillData(skill);
  const SkillIcon = data.Icon;

  const level =
    data.proficiency === null
      ? "UNRANKED"
      : data.proficiency >= 90
      ? "MASTERED"
      : data.proficiency >= 75
      ? "ADVANCED"
      : data.proficiency >= 50
      ? "INTERMEDIATE"
      : data.proficiency >= 25
      ? "DEVELOPING"
      : "BEGINNER";

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-[#020713]/85 p-4 backdrop-blur-md"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="skill-detail-title"
        className="relative w-full max-w-md overflow-hidden border border-cyan-200/30 bg-[#071426] shadow-[0_0_70px_rgba(0,0,0,0.7)]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="h-[3px] bg-gradient-to-r from-blue-600 via-cyan-200 to-transparent" />

        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <p className="font-mono text-[9px] tracking-[0.25em] text-cyan-200/50">
              ABILITY INFORMATION
            </p>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close skill details"
              className="flex h-9 w-9 items-center justify-center border border-blue-200/15 text-slate-400 transition hover:border-cyan-200/50 hover:text-white"
            >
              <X size={17} />
            </button>
          </div>

          <div className="mt-9 flex flex-col items-center text-center">
            <div className="relative flex h-28 w-28 items-center justify-center rounded-full border border-cyan-200/50 bg-[#102c48] text-cyan-100 shadow-[0_0_35px_rgba(34,211,238,0.2)]">
              <div className="absolute inset-[-9px] rounded-full border border-cyan-200/20" />
              <div className="absolute inset-[-16px] rounded-full border border-blue-200/10" />
              <SkillIcon size={42} strokeWidth={1.4} />
            </div>

            <p className="mt-8 font-mono text-[9px] tracking-[0.25em] text-blue-200/45">
              {group?.name || "SKILL"}
            </p>

            <h2
              id="skill-detail-title"
              className="mt-2 break-words text-3xl font-bold tracking-wide text-white"
            >
              {data.name}
            </h2>

            <span className="mt-3 border border-cyan-200/20 bg-cyan-200/[0.05] px-4 py-2 font-mono text-[9px] tracking-[0.2em] text-cyan-100/80">
              {level}
            </span>
          </div>

          <div className="mt-9 border-t border-blue-200/10 pt-6">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[9px] tracking-[0.2em] text-slate-400">
                PROFICIENCY
              </span>
              <span className="font-mono text-2xl font-bold text-cyan-100">
                {data.proficiency !== null ? `${data.proficiency}%` : "N/A"}
              </span>
            </div>

            <div className="mt-4 h-2 overflow-hidden rounded-full bg-blue-200/10">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-200 transition-all duration-700"
                style={{
                  width: `${data.proficiency ?? 0}%`,
                }}
              />
            </div>
          </div>

          <div className="mt-7 flex items-center justify-center gap-2 text-[9px] tracking-[0.15em] text-blue-200/40">
            <Sparkles size={13} className="text-cyan-200/70" />
            ELJAY STUDIO / SKILL TREE
          </div>
        </div>
      </section>
    </div>
  );
}

export default function SkillsScreen({ groupedSkills = [], loading }) {
  const [selectedSkill, setSelectedSkill] = useState(null);

  const visibleGroups = useMemo(
    () => groupedSkills.filter((group) => (group.items ?? []).length > 0),
    [groupedSkills]
  );

  const totalSkills = visibleGroups.reduce(
    (total, group) => total + (group.items ?? []).length,
    0
  );

  return (
    <ScreenFrame
      number="03"
      eyebrow="TOOLS OF THE TRADE"
      title="SKILLS"
      description="Technologies, tools, and capabilities I'm learning and developing."
      backgroundVideo="/videos/sections/skills.mp4"
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="h-[380px] animate-pulse border border-blue-300/10 bg-[#0A1427]/70"
            />
          ))}
        </div>
      ) : totalSkills === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center border border-dashed border-blue-300/20 bg-[#0A1427]/40 px-6 text-center">
          <CircleDot size={38} className="mb-4 text-cyan-200/40" />
          <h2 className="text-lg font-semibold tracking-[0.2em] text-white">
            NO ABILITIES DISCOVERED
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            Published skills will appear here as nodes in the skill tree.
          </p>
          <span className="mt-5 font-mono text-[10px] tracking-[0.3em] text-blue-300/50">
            ELJAY STUDIO / SKILL TREE
          </span>
        </div>
      ) : (
        <div className="space-y-7">
          <div className="relative flex flex-wrap items-center justify-between gap-5 border border-blue-200/15 bg-[#071326]/85 p-5 sm:p-6">
            <div>
              <div className="flex items-center gap-2">
                <Zap size={13} className="text-cyan-200" />
                <p className="font-mono text-[9px] tracking-[0.25em] text-cyan-200/60">
                  CHARACTER ABILITY SYSTEM
                </p>
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-[0.1em] text-white">
                SKILL TREE
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Select an ability orb to view its proficiency.
              </p>
            </div>

            <div className="flex gap-3">
              <div className="min-w-[90px] border border-blue-200/15 bg-blue-200/[0.04] px-4 py-3">
                <p className="font-mono text-[8px] tracking-widest text-slate-500">
                  BRANCHES
                </p>
                <p className="mt-1 text-2xl font-bold text-cyan-100">
                  {String(visibleGroups.length).padStart(2, "0")}
                </p>
              </div>

              <div className="min-w-[90px] border border-blue-200/15 bg-blue-200/[0.04] px-4 py-3">
                <p className="font-mono text-[8px] tracking-widest text-slate-500">
                  ABILITIES
                </p>
                <p className="mt-1 text-2xl font-bold text-cyan-100">
                  {String(totalSkills).padStart(2, "0")}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
            {visibleGroups.map((group) => {
              const groupIndex = groupedSkills.indexOf(group);

              return (
                <SkillBranch
                  key={group.id ?? groupIndex}
                  group={group}
                  groupIndex={groupIndex}
                  selectedSkill={selectedSkill?.skill}
                  onSelect={(skill, selectedGroup) =>
                    setSelectedSkill({
                      skill,
                      group: selectedGroup,
                    })
                  }
                />
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-200/10 pt-4">
            <span className="font-mono text-[8px] tracking-[0.18em] text-slate-500">
              ELJAY STUDIO / ABILITY DATABASE
            </span>
            <span className="flex items-center gap-2 font-mono text-[8px] tracking-[0.18em] text-cyan-200/50">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
              SYSTEM ONLINE
            </span>
          </div>
        </div>
      )}

      {selectedSkill && (
        <SkillDetail
          skill={selectedSkill.skill}
          group={selectedSkill.group}
          onClose={() => setSelectedSkill(null)}
        />
      )}
    </ScreenFrame>
  );
}
