import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Search,
  ExternalLink,
  GitBranch,
  Layers3,
  ScanLine,
  Database,
  X,
  Star,
  Code2,
} from "lucide-react";

import ScreenFrame from "../../../components/experience/ScreenFrame";
import { getValue } from "../../../hooks/usePortfolioData";

function getTechList(technologies) {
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
}

function getProjectData(project, index, getProjectImage) {
  return {
    id: project.id ?? index,
    number: String(index + 1).padStart(2, "0"),
    title: getValue(project, ["title", "name"], "Untitled Project"),
    slug: getValue(project, ["slug"], `project-${index + 1}`),
    description: getValue(
      project,
      ["description"],
      getValue(
        project,
        ["short_description"],
        "A digital creation built through creativity and experimentation."
      )
    ),
    shortDescription: getValue(
      project,
      ["short_description", "description"],
      "A digital creation built through creativity and experimentation."
    ),
    category: getValue(project, ["category"], "Digital Project"),
    role: getValue(project, ["role"], ""),
    image: getProjectImage?.(project) || project.thumbnail_url || "",
    technologies: getTechList(project.technologies),
    liveUrl: getValue(project, ["live_url"], ""),
    repositoryUrl: getValue(project, ["repository_url"], ""),
    featured: Boolean(project.is_featured),
    original: project,
  };
}

function ArchiveLoading() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between gap-4">
        <div className="space-y-3">
          <div className="h-3 w-32 animate-pulse bg-blue-200/10" />
          <div className="h-8 w-64 animate-pulse bg-blue-200/10" />
        </div>
        <div className="h-10 w-32 animate-pulse bg-blue-200/10" />
      </div>

      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="overflow-hidden border border-blue-200/10 bg-[#091326]/70"
          >
            <div className="aspect-[16/10] animate-pulse bg-blue-200/[0.06]" />
            <div className="space-y-4 p-5">
              <div className="h-3 w-20 animate-pulse bg-blue-200/10" />
              <div className="h-6 w-3/4 animate-pulse bg-blue-200/10" />
              <div className="h-3 w-full animate-pulse bg-blue-200/10" />
              <div className="h-3 w-2/3 animate-pulse bg-blue-200/10" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function EmptyArchive() {
  return (
    <div className="relative flex min-h-[400px] flex-col items-center justify-center overflow-hidden border border-dashed border-blue-300/20 bg-[#071326]/70 px-6 text-center">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(40,130,220,0.14),transparent_65%)]" />

      <div className="relative">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center border border-cyan-200/20 bg-cyan-200/[0.04] text-cyan-200/50">
          <Database size={34} strokeWidth={1} />
        </div>

        <p className="mb-3 text-[9px] tracking-[0.4em] text-cyan-200/50">
          DATABASE / 02
        </p>

        <h2 className="text-2xl font-semibold tracking-[0.2em] text-white">
          ARCHIVE EMPTY
        </h2>

        <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-slate-400">
          No published projects are currently available. New creations will
          appear here once they are added to the archive.
        </p>

        <div className="mx-auto mt-7 h-px w-20 bg-gradient-to-r from-transparent via-cyan-300/60 to-transparent" />

        <p className="mt-5 text-[9px] tracking-[0.3em] text-blue-200/40">
          ELJAY STUDIO / PROJECT DATABASE
        </p>
      </div>
    </div>
  );
}

function ProjectCard({ project, selected, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={`group relative flex w-full min-w-0 flex-col overflow-hidden border text-left transition-all duration-500 ${
        project.featured
          ? "featured-project-card border-cyan-300/50 bg-[#0b1c32] shadow-[0_0_25px_rgba(34,211,238,0.13),inset_0_0_25px_rgba(34,211,238,0.035)] hover:-translate-y-1 hover:border-cyan-200 hover:shadow-[0_0_40px_rgba(34,211,238,0.24)]"
          : selected
          ? "border-cyan-200/60 bg-[#10223c] shadow-[0_0_35px_rgba(34,211,238,0.12)]"
          : "border-blue-200/10 bg-[#091326]/85 hover:-translate-y-1 hover:border-cyan-200/40 hover:bg-[#0c1b31]"
      }`}
    >
      {project.featured && (
        <>
          <div className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_top_right,rgba(34,211,238,0.13),transparent_55%)]" />
          <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-px bg-gradient-to-r from-transparent via-cyan-200 to-transparent opacity-80" />
          <div className="pointer-events-none absolute bottom-0 left-0 z-20 h-[2px] w-full bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
        </>
      )}
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#050B18]">
        {project.image ? (
          <img
            src={project.image}
            alt={`${project.title} preview`}
            loading="lazy"
            className="h-full w-full object-cover opacity-65 transition-all duration-700 group-hover:scale-105 group-hover:opacity-100"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(35,120,220,0.2),transparent_70%)]">
            <Layers3 size={55} strokeWidth={0.8} className="text-cyan-200/25" />
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-[#050B18] via-[#050B18]/10 to-[#050B18]/20" />

        <div className="absolute left-4 top-4 flex items-center gap-2">
          <span className="h-px w-5 bg-cyan-300/70" />
          <span className="text-[9px] font-semibold tracking-[0.25em] text-cyan-100">
            FILE / {project.number}
          </span>
        </div>

        {project.featured && (
          <div className="absolute right-4 top-4 flex items-center gap-1.5 border border-amber-200/30 bg-[#080f1c]/80 px-2.5 py-1.5 text-[8px] tracking-[0.15em] text-amber-200 backdrop-blur-md">
            <Star size={10} fill="currentColor" />
            FEATURED
          </div>
        )}

        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
          <span className="border border-cyan-200/20 bg-[#050B18]/75 px-3 py-1.5 text-[9px] tracking-[0.18em] text-cyan-100/90 backdrop-blur-md">
            {project.category.toUpperCase()}
          </span>

          <span className="text-[9px] tracking-[0.15em] text-white/40">
            ELJAY / {project.number}
          </span>
        </div>

        <div className="pointer-events-none absolute inset-0 border-b border-cyan-200/10" />

        {selected && (
          <div className="absolute inset-0 border-2 border-cyan-200/50">
            <div className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-cyan-200" />
            <div className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-cyan-200" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <span className="text-[9px] tracking-[0.25em] text-blue-200/40">
            DIGITAL ARTIFACT
          </span>

          <span className="text-[9px] tracking-widest text-cyan-200/50">
            {project.number}
          </span>
        </div>

        <h3 className="text-lg font-semibold tracking-wide text-white transition-colors group-hover:text-cyan-100 sm:text-xl">
          {project.title}
        </h3>

        <p className="mt-3 line-clamp-2 text-xs leading-6 text-slate-400">
          {project.shortDescription}
        </p>

        {project.technologies.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.technologies.slice(0, 3).map((tech, index) => (
              <span
                key={`${tech}-${index}`}
                className="border border-blue-200/10 bg-blue-200/[0.04] px-2.5 py-1 text-[9px] text-blue-100/65"
              >
                {tech}
              </span>
            ))}

            {project.technologies.length > 3 && (
              <span className="px-1.5 py-1 text-[9px] text-slate-500">
                +{project.technologies.length - 3}
              </span>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center justify-between border-t border-blue-200/10 pt-4">
          <span className="text-[9px] tracking-[0.18em] text-slate-500">
            INSPECT ARTIFACT
          </span>

          <span className="flex h-8 w-8 items-center justify-center border border-cyan-200/20 text-cyan-100 transition-all duration-300 group-hover:border-cyan-200/60 group-hover:bg-cyan-200/10">
            <ArrowUpRight size={15} />
          </span>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-cyan-200/70 transition-all duration-700 group-hover:w-full" />
    </button>
  );
}

function ProjectInspection({ project, index, total, onBack, onNavigate }) {
  const hasPrevious = index > 0;
  const hasNext = index < total - 1;

  return (
    <div className="animate-in fade-in duration-500">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-blue-200/10 pb-5">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 text-[10px] font-semibold tracking-[0.2em] text-cyan-100/70 transition hover:text-white"
        >
          <ArrowLeft size={15} />
          BACK TO ARCHIVE
        </button>

        <div className="flex items-center gap-3 text-[9px] tracking-[0.2em] text-blue-200/40">
          <span>ARTIFACT INSPECTION</span>
          <span className="text-cyan-200/50">
            {String(index + 1).padStart(2, "0")} /{" "}
            {String(total).padStart(2, "0")}
          </span>
        </div>
      </div>

      <div className="grid gap-7 xl:grid-cols-[1.3fr_0.7fr]">
        <div className="min-w-0">
          <div className="group relative overflow-hidden border border-cyan-200/20 bg-[#050B18]">
            <div className="absolute left-4 top-4 z-10 flex items-center gap-2 border border-cyan-200/20 bg-[#050B18]/80 px-3 py-2 backdrop-blur-md">
              <ScanLine size={12} className="text-cyan-200" />
              <span className="text-[8px] tracking-[0.2em] text-cyan-100">
                ARTIFACT PREVIEW
              </span>
            </div>

            {project.image ? (
              <img
                src={project.image}
                alt={`${project.title} full preview`}
                className="aspect-[16/10] w-full object-contain transition-transform duration-700 group-hover:scale-[1.015]"
              />
            ) : (
              <div className="flex aspect-[16/10] w-full items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(35,120,220,0.18),transparent_70%)]">
                <Layers3
                  size={75}
                  strokeWidth={0.7}
                  className="text-cyan-200/30"
                />
              </div>
            )}

            <div className="pointer-events-none absolute inset-0 border border-cyan-200/10" />

            <div className="absolute bottom-4 left-4 text-[8px] tracking-[0.2em] text-white/40">
              ELJAY STUDIO / DIGITAL ARCHIVE
            </div>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <span className="text-[9px] tracking-[0.2em] text-blue-200/40">
              FILE REFERENCE: {project.slug}
            </span>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate(index - 1)}
                disabled={!hasPrevious}
                aria-label="Previous project"
                className="flex h-9 w-9 items-center justify-center border border-blue-200/15 text-cyan-100 transition hover:border-cyan-200/50 hover:bg-cyan-200/10 disabled:cursor-not-allowed disabled:opacity-25"
              >
                <ArrowLeft size={15} />
              </button>

              <button
                type="button"
                onClick={() => onNavigate(index + 1)}
                disabled={!hasNext}
                aria-label="Next project"
                className="flex h-9 w-9 items-center justify-center border border-blue-200/15 text-cyan-100 transition hover:border-cyan-200/50 hover:bg-cyan-200/10 disabled:cursor-not-allowed disabled:opacity-25"
              >
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col">
          <div className="mb-5 flex items-center gap-3">
            <span className="h-px w-7 bg-cyan-300/60" />
            <span className="text-[9px] font-semibold tracking-[0.3em] text-cyan-200/55">
              PROJECT DOSSIER
            </span>
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="border border-cyan-200/20 bg-cyan-200/[0.05] px-3 py-1.5 text-[9px] tracking-[0.17em] text-cyan-100">
              {project.category.toUpperCase()}
            </span>

            {project.featured && (
              <span className="flex items-center gap-1.5 border border-amber-200/20 px-3 py-1.5 text-[9px] tracking-[0.12em] text-amber-200">
                <Star size={10} fill="currentColor" />
                FEATURED
              </span>
            )}
          </div>

          <h2 className="break-words text-3xl font-semibold leading-tight tracking-wide text-white sm:text-4xl">
            {project.title}
          </h2>

          <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-400">
            {project.description}
          </p>

          <div className="mt-7 space-y-4 border-y border-blue-200/10 py-5">
            <div className="flex items-start justify-between gap-4">
              <span className="text-[9px] tracking-[0.2em] text-blue-200/40">
                CATEGORY
              </span>
              <span className="max-w-[65%] text-right text-xs text-slate-300">
                {project.category}
              </span>
            </div>

            {project.role && (
              <div className="flex items-start justify-between gap-4">
                <span className="text-[9px] tracking-[0.2em] text-blue-200/40">
                  MY ROLE
                </span>
                <span className="max-w-[65%] text-right text-xs text-slate-300">
                  {project.role}
                </span>
              </div>
            )}

            <div className="flex items-start justify-between gap-4">
              <span className="text-[9px] tracking-[0.2em] text-blue-200/40">
                FILE ID
              </span>
              <span className="max-w-[65%] break-all text-right text-xs text-slate-400">
                {project.slug}
              </span>
            </div>
          </div>

          {project.technologies.length > 0 && (
            <div className="mt-6">
              <div className="mb-4 flex items-center gap-2">
                <Code2 size={13} className="text-cyan-200/60" />
                <span className="text-[9px] font-semibold tracking-[0.25em] text-blue-200/50">
                  TECHNOLOGY MATRIX
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {project.technologies.map((tech, index) => (
                  <span
                    key={`${tech}-${index}`}
                    className="border border-blue-200/15 bg-blue-200/[0.04] px-3 py-2 text-[10px] text-blue-100/75"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto flex flex-col gap-3 pt-8 sm:flex-row xl:flex-col 2xl:flex-row">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-3 bg-cyan-200 px-5 py-3.5 text-[10px] font-bold tracking-[0.15em] text-[#06101e] transition hover:bg-white"
              >
                LIVE DEMO
                <ExternalLink size={14} />
              </a>
            )}

            {project.repositoryUrl && (
              <a
                href={project.repositoryUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-3 border border-cyan-200/25 px-5 py-3.5 text-[10px] font-semibold tracking-[0.15em] text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-200/10 hover:text-white"
              >
                SOURCE CODE
                <GitBranch size={14} />
              </a>
            )}
          </div>

          {!project.liveUrl && !project.repositoryUrl && (
            <p className="mt-5 text-[9px] tracking-[0.15em] text-slate-600">
              NO EXTERNAL LINKS AVAILABLE
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProjectsScreen({
  projects = [],
  getProjectImage,
  loading,
}) {
  const [selectedId, setSelectedId] = useState(null);
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [search, setSearch] = useState("");

  const archiveProjects = useMemo(
    () =>
      projects.map((project, index) =>
        getProjectData(project, index, getProjectImage)
      ),
    [projects, getProjectImage]
  );

  const categories = useMemo(
    () => [
      "ALL",
      ...new Set(
        archiveProjects
          .map((project) => project.category)
          .filter((category) => category && category !== "Digital Project")
      ),
    ],
    [archiveProjects]
  );

  const filteredProjects = useMemo(() => {
    const query = search.trim().toLowerCase();

    return archiveProjects
      .filter((project) => {
        const matchesCategory =
          activeCategory === "ALL" || project.category === activeCategory;

        const searchable = [
          project.title,
          project.category,
          project.shortDescription,
          project.description,
          project.role,
          ...project.technologies,
        ]
          .join(" ")
          .toLowerCase();

        return matchesCategory && (!query || searchable.includes(query));
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [archiveProjects, activeCategory, search]);

  const selectedProject = archiveProjects.find(
    (project) => String(project.id) === String(selectedId)
  );

  const selectedIndex = selectedProject
    ? archiveProjects.findIndex(
        (project) => String(project.id) === String(selectedId)
      )
    : -1;

  const featuredProjects = archiveProjects.filter(
    (project) => project.featured
  ).length;

  function navigateProject(nextIndex) {
    if (nextIndex < 0 || nextIndex >= archiveProjects.length) return;

    setSelectedId(archiveProjects[nextIndex].id);
  }

  useEffect(() => {
    if (!selectedProject) return;

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        setSelectedId(null);
      }

      if (event.key === "ArrowLeft") {
        navigateProject(selectedIndex - 1);
      }

      if (event.key === "ArrowRight") {
        navigateProject(selectedIndex + 1);
      }
    }

    window.addEventListener("keydown", handleKeyDown);

    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedId, selectedIndex, archiveProjects.length]);

  useEffect(() => {
    if (
      selectedId !== null &&
      !archiveProjects.some(
        (project) => String(project.id) === String(selectedId)
      )
    ) {
      setSelectedId(null);
    }
  }, [archiveProjects, selectedId]);

  return (
    <ScreenFrame
      number="02"
      eyebrow="THE DIGITAL ARCHIVE"
      title="PROJECTS"
      description="A collection of digital artifacts, experiments, and creations."
      backgroundVideo="/videos/sections/projects.mp4"
    >
      {loading ? (
        <ArchiveLoading />
      ) : archiveProjects.length === 0 ? (
        <EmptyArchive />
      ) : selectedProject ? (
        <ProjectInspection
          project={selectedProject}
          index={selectedIndex}
          total={archiveProjects.length}
          onBack={() => setSelectedId(null)}
          onNavigate={navigateProject}
        />
      ) : (
        <div className="space-y-8">
          {/* Archive Header */}
          <div className="relative overflow-hidden border border-blue-200/10 bg-[#071326]/75 p-5 sm:p-7">
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_right,rgba(34,211,238,0.10),transparent_55%)]" />

            <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center border border-cyan-200/20 bg-cyan-200/[0.05] text-cyan-200">
                    <Database size={16} />
                  </div>

                  <div>
                    <p className="text-[9px] tracking-[0.3em] text-cyan-200/60">
                      ELJAY STUDIO
                    </p>
                    <p className="mt-1 text-[8px] tracking-[0.2em] text-blue-200/35">
                      CENTRAL PROJECT DATABASE
                    </p>
                  </div>
                </div>

                <h2 className="text-2xl font-semibold tracking-[0.12em] text-white sm:text-3xl">
                  DIGITAL ARCHIVE
                </h2>

                <p className="mt-3 max-w-xl text-xs leading-6 text-slate-400">
                  Browse the collection of projects developed through
                  experimentation, creativity, and technology.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:min-w-[260px]">
                <div className="border border-blue-200/10 bg-[#050B18]/60 p-4">
                  <p className="text-[8px] tracking-[0.2em] text-blue-200/40">
                    TOTAL FILES
                  </p>
                  <p className="mt-2 text-3xl font-light tabular-nums text-cyan-100">
                    {String(archiveProjects.length).padStart(2, "0")}
                  </p>
                </div>

                <div className="border border-blue-200/10 bg-[#050B18]/60 p-4">
                  <p className="text-[8px] tracking-[0.2em] text-blue-200/40">
                    FEATURED
                  </p>
                  <p className="mt-2 text-3xl font-light tabular-nums text-cyan-100">
                    {String(featuredProjects).padStart(2, "0")}
                  </p>
                </div>
              </div>
            </div>

            <div className="pointer-events-none absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-cyan-300/40 to-transparent" />
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col gap-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <span className="h-px w-7 bg-cyan-300/60" />
                <h3 className="text-[10px] font-semibold tracking-[0.3em] text-blue-100/60">
                  ARCHIVE COLLECTION
                </h3>
              </div>

              <div className="relative w-full sm:max-w-xs">
                <Search
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-cyan-200/40"
                />

                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search archive..."
                  aria-label="Search projects"
                  className="w-full border border-blue-200/15 bg-[#071326]/80 py-3 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-slate-600 focus:border-cyan-200/40"
                />

                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                  className={`border px-4 py-2.5 text-[9px] font-semibold tracking-[0.15em] transition-all duration-300 ${
                    activeCategory === category
                      ? "border-cyan-200/60 bg-cyan-200/10 text-cyan-100"
                      : "border-blue-200/10 bg-[#071326]/60 text-blue-100/45 hover:border-cyan-200/30 hover:text-cyan-100"
                  }`}
                >
                  {category.toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Project Collection */}
          {filteredProjects.length === 0 ? (
            <div className="flex min-h-[260px] flex-col items-center justify-center border border-dashed border-blue-200/15 bg-[#071326]/50 px-6 text-center">
              <Search size={27} className="mb-4 text-cyan-200/30" />

              <h3 className="text-sm tracking-[0.15em] text-white">
                NO MATCHING ARTIFACTS
              </h3>

              <p className="mt-3 max-w-sm text-xs leading-6 text-slate-500">
                No projects match your current search or category filter.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setActiveCategory("ALL");
                }}
                className="mt-5 text-[9px] tracking-[0.2em] text-cyan-200/70 hover:text-white"
              >
                CLEAR FILTERS
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-4">
                <p className="text-[9px] tracking-[0.2em] text-slate-500">
                  DISPLAYING {filteredProjects.length} OF{" "}
                  {archiveProjects.length} FILES
                </p>

                <p className="text-[8px] tracking-[0.2em] text-blue-200/30">
                  SELECT AN ARTIFACT TO INSPECT
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {filteredProjects.map((project) => (
                  <ProjectCard
                    key={project.id}
                    project={project}
                    selected={false}
                    onClick={() => setSelectedId(project.id)}
                  />
                ))}
              </div>
            </>
          )}

          {/* Archive Footer */}
          <div className="flex flex-col justify-between gap-3 border-t border-blue-200/10 pt-5 sm:flex-row sm:items-center">
            <p className="text-[8px] tracking-[0.25em] text-blue-200/30">
              ELJAY STUDIO / DIGITAL ARCHIVE
            </p>

            <p className="text-[8px] tracking-[0.2em] text-blue-200/30">
              END OF DATABASE INDEX
            </p>
          </div>
        </div>
      )}
    </ScreenFrame>
  );
}
