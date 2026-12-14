import ScreenFrame from "../../../components/experience/ScreenFrame";
import { getValue } from "../../../hooks/usePortfolioData";

export default function SkillsScreen({ groupedSkills = [], loading }) {
  const hasSkills = groupedSkills.some(
    (group) => (group.items ?? []).length > 0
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
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="animate-pulse border border-blue-300/10 bg-[#0A1427]/70 p-5"
            >
              <div className="mb-5 h-4 w-32 bg-blue-200/10" />
              <div className="grid grid-cols-2 gap-3">
                {[1, 2, 3, 4].map((skill) => (
                  <div key={skill} className="h-20 bg-blue-200/5" />
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : !hasSkills ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center border border-dashed border-blue-300/20 bg-[#0A1427]/40 px-6 text-center">
          <span className="mb-4 text-4xl text-blue-300/50">⌘</span>

          <h2 className="text-lg font-semibold tracking-[0.2em] text-white">
            DATABASE EMPTY
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            No published skills available yet. Technologies and capabilities
            will be displayed here.
          </p>

          <span className="mt-5 text-[10px] tracking-[0.3em] text-blue-300/50">
            ELJAY STUDIO / SKILL DATABASE
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {groupedSkills.map((group, groupIndex) => {
            const skills = group.items ?? [];

            if (skills.length === 0) return null;

            return (
              <section
                key={group.id ?? groupIndex}
                className="group relative border border-blue-300/15 bg-[#0A1427]/75 p-5 transition-all duration-500 hover:border-cyan-300/35 hover:shadow-[0_10px_35px_rgba(0,170,255,0.07)] sm:p-6"
              >
                {/* Category heading */}
                <div className="mb-6 flex items-start justify-between gap-4">
                  <div>
                    <div className="mb-3 flex items-center gap-3">
                      <span className="h-px w-7 bg-cyan-300/70" />
                      <span className="text-[10px] tracking-[0.25em] text-blue-200/50">
                        CATEGORY / {String(groupIndex + 1).padStart(2, "0")}
                      </span>
                    </div>

                    <h2 className="text-xl font-semibold tracking-wide text-white sm:text-2xl">
                      {group.name}
                    </h2>
                  </div>

                  <div className="shrink-0 border border-blue-300/20 bg-blue-300/5 px-3 py-2 text-center">
                    <span className="block text-lg font-semibold text-cyan-200">
                      {String(skills.length).padStart(2, "0")}
                    </span>
                    <span className="text-[9px] tracking-widest text-slate-500">
                      SKILLS
                    </span>
                  </div>
                </div>

                {/* Skills */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {skills.map((skill, skillIndex) => {
                    const name = getValue(skill, ["name", "title"], "Skill");

                    const proficiency = getValue(
                      skill,
                      ["proficiency", "level"],
                      "Technology"
                    );

                    return (
                      <article
                        key={skill.id ?? `${groupIndex}-${skillIndex}`}
                        className="group/skill relative overflow-hidden border border-blue-300/10 bg-[#071020]/70 p-4 transition-all duration-300 hover:border-cyan-300/40 hover:bg-blue-400/[0.06]"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <h3 className="break-words text-sm font-semibold tracking-wide text-slate-100 transition-colors group-hover/skill:text-cyan-200">
                              {name}
                            </h3>

                            <p className="mt-2 text-[10px] tracking-[0.15em] text-blue-200/50">
                              {proficiency}
                            </p>
                          </div>

                          <span className="text-xs text-cyan-300/40 transition-all duration-300 group-hover/skill:translate-x-0.5 group-hover/skill:-translate-y-0.5 group-hover/skill:text-cyan-200">
                            ◇
                          </span>
                        </div>

                        <div className="mt-5 h-px w-full overflow-hidden bg-blue-300/10">
                          <div className="h-full w-0 bg-cyan-300/70 transition-all duration-700 group-hover/skill:w-full" />
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Decorative corner */}
                <div className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-r border-t border-cyan-300/25 transition-all duration-300 group-hover:h-12 group-hover:w-12 group-hover:border-cyan-300/60" />
              </section>
            );
          })}
        </div>
      )}
    </ScreenFrame>
  );
}
