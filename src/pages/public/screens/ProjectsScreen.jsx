import ScreenFrame from "../../../components/experience/ScreenFrame";
import { getValue } from "../../../hooks/usePortfolioData";

export default function ProjectsScreen({
  projects = [],
  getProjectImage,
  loading,
}) {
  const getTechList = (technologies) => {
    if (Array.isArray(technologies)) {
      return technologies.filter(Boolean);
    }

    if (typeof technologies === "string") {
      return technologies
        .split(",")
        .map((tech) => tech.trim())
        .filter(Boolean);
    }

    return [];
  };

  return (
    <ScreenFrame
      number="02"
      eyebrow="SELECTED CREATIONS"
      title="PROJECTS"
      description="A collection of projects, experiments, and digital products."
      backgroundVideo="/videos/sections/projects.mp4"
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {[1, 2, 3, 4].map((item) => (
            <div
              key={item}
              className="overflow-hidden border border-blue-300/10 bg-[#091326]/80"
            >
              <div className="aspect-[16/9] animate-pulse bg-blue-200/[0.07]" />

              <div className="space-y-4 p-6">
                <div className="h-3 w-24 animate-pulse bg-blue-200/10" />
                <div className="h-7 w-2/3 animate-pulse bg-blue-200/10" />
                <div className="h-3 w-full animate-pulse bg-blue-200/10" />
                <div className="h-3 w-4/5 animate-pulse bg-blue-200/10" />

                <div className="flex gap-2 pt-2">
                  <div className="h-6 w-16 animate-pulse bg-blue-200/10" />
                  <div className="h-6 w-20 animate-pulse bg-blue-200/10" />
                  <div className="h-6 w-14 animate-pulse bg-blue-200/10" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : projects.length === 0 ? (
        <div className="relative flex min-h-[340px] flex-col items-center justify-center overflow-hidden border border-dashed border-blue-300/20 bg-[#091326]/50 px-6 text-center">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(40,130,220,0.12),transparent_65%)]" />

          <div className="relative">
            <div className="mb-5 text-5xl font-light text-cyan-200/40">◇</div>

            <p className="mb-3 text-[10px] tracking-[0.35em] text-cyan-200/50">
              DATABASE / 02
            </p>

            <h2 className="text-xl font-semibold tracking-[0.2em] text-white">
              ARCHIVE EMPTY
            </h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-slate-400">
              No published projects available yet. New creations will appear
              here once they are added to the archive.
            </p>

            <div className="mx-auto mt-7 h-px w-16 bg-gradient-to-r from-transparent via-cyan-300/50 to-transparent" />

            <p className="mt-5 text-[9px] tracking-[0.3em] text-blue-200/40">
              ELJAY STUDIO / PROJECT DATABASE
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          {projects.map((project, index) => {
            const image = getProjectImage?.(project);

            const title = getValue(
              project,
              ["title", "name"],
              "Untitled Project"
            );

            const description = getValue(
              project,
              ["short_description", "description", "summary"],
              "A digital creation built through creativity and experimentation."
            );

            const category = getValue(
              project,
              ["category", "project_type", "type"],
              "PROJECT"
            );

            const url = getValue(
              project,
              ["project_url", "live_url", "demo_url"],
              ""
            );

            const technologies = getValue(
              project,
              ["technologies", "tech_stack", "techStack"],
              []
            );

            const techList = getTechList(technologies);

            return (
              <article
                key={project.id ?? index}
                className="group relative overflow-hidden border border-blue-200/10 bg-[#091326]/85 transition-all duration-500 hover:-translate-y-1 hover:border-cyan-200/40 hover:shadow-[0_18px_55px_rgba(0,150,255,0.10)]"
              >
                {/* Image Preview */}
                <div className="relative aspect-[16/9] overflow-hidden bg-[#050B18]">
                  {image ? (
                    <img
                      src={image}
                      alt={`${title} preview`}
                      loading="lazy"
                      className="h-full w-full object-cover opacity-80 transition-all duration-700 group-hover:scale-[1.04] group-hover:opacity-100"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(35,120,220,0.18),transparent_70%)]">
                      <span className="text-6xl font-extralight text-cyan-200/25">
                        ◇
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-[#050B18] via-[#050B18]/10 to-[#050B18]/20" />

                  <div className="absolute left-5 top-5 flex items-center gap-3">
                    <span className="h-px w-5 bg-cyan-300/70" />

                    <span className="text-[9px] font-semibold tracking-[0.25em] text-cyan-100">
                      ARCHIVE {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="absolute bottom-5 left-5">
                    <span className="border border-cyan-200/20 bg-[#050B18]/75 px-3 py-1.5 text-[9px] font-medium tracking-[0.22em] text-cyan-100/90 backdrop-blur-md">
                      {String(category).toUpperCase()}
                    </span>
                  </div>

                  <div className="absolute bottom-5 right-5 text-[9px] tracking-[0.2em] text-white/40">
                    ELJAY / {String(index + 1).padStart(2, "0")}
                  </div>

                  <div className="pointer-events-none absolute inset-0 border-b border-cyan-200/10" />
                </div>

                {/* Project Information */}
                <div className="relative p-5 sm:p-7">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="h-px w-7 bg-cyan-300/60" />

                    <span className="text-[9px] font-semibold tracking-[0.3em] text-blue-200/45">
                      PROJECT INFORMATION
                    </span>
                  </div>

                  <h2 className="text-xl font-semibold tracking-wide text-white transition-colors duration-300 group-hover:text-cyan-100 sm:text-2xl">
                    {title}
                  </h2>

                  <p className="mt-3 line-clamp-3 text-sm leading-7 text-slate-400">
                    {description}
                  </p>

                  {techList.length > 0 && (
                    <div className="mt-6">
                      <p className="mb-3 text-[9px] font-semibold tracking-[0.25em] text-blue-200/40">
                        TECHNOLOGIES
                      </p>

                      <div className="flex flex-wrap gap-2">
                        {techList.map((tech, techIndex) => (
                          <span
                            key={`${tech}-${techIndex}`}
                            className="border border-blue-200/10 bg-blue-300/[0.04] px-3 py-1.5 text-[10px] tracking-wide text-blue-100/70 transition-colors duration-300 group-hover:border-cyan-200/20 group-hover:text-cyan-100/90"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-7 flex items-center justify-between gap-4 border-t border-blue-200/10 pt-5">
                    <div>
                      <p className="text-[9px] tracking-[0.2em] text-slate-500">
                        ELJAY STUDIO
                      </p>

                      <p className="mt-1 text-[9px] tracking-[0.15em] text-blue-200/30">
                        DIGITAL CREATION
                      </p>
                    </div>

                    {url ? (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View ${title} project`}
                        className="group/link inline-flex shrink-0 items-center gap-3 border border-cyan-200/25 px-4 py-3 text-[10px] font-semibold tracking-[0.16em] text-cyan-100 transition-all duration-300 hover:border-cyan-200/60 hover:bg-cyan-200/10 hover:text-white"
                      >
                        VIEW PROJECT
                        <span className="text-base transition-transform duration-300 group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5">
                          ↗
                        </span>
                      </a>
                    ) : (
                      <span className="text-[9px] tracking-[0.15em] text-slate-600">
                        NO LIVE PREVIEW
                      </span>
                    )}
                  </div>
                </div>

                {/* Decorative Details */}
                <div className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-r border-t border-cyan-200/25 transition-all duration-500 group-hover:h-12 group-hover:w-12 group-hover:border-cyan-200/60" />

                <div className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-cyan-200/60 transition-all duration-700 group-hover:w-full" />
              </article>
            );
          })}
        </div>
      )}
    </ScreenFrame>
  );
}
