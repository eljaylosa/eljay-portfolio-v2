import ScreenFrame from "../../../components/experience/ScreenFrame";
import { formatDate, getValue } from "../../../hooks/usePortfolioData";

export default function ExperienceScreen({ experiences = [], loading }) {
  return (
    <ScreenFrame
      number="04"
      eyebrow="THE JOURNEY SO FAR"
      title="EXPERIENCE"
      description="Experiences and milestones that contribute to my growth."
      backgroundVideo="/videos/sections/experience.mp4"
    >
      {loading ? (
        <div className="space-y-6">
          {[1, 2, 3].map((item) => (
            <div key={item} className="flex gap-5 animate-pulse">
              <div className="flex flex-col items-center">
                <div className="h-4 w-4 rounded-full bg-blue-300/20" />
                <div className="mt-3 h-32 w-px bg-blue-300/10" />
              </div>

              <div className="flex-1 space-y-4 border border-blue-300/10 bg-[#0A1427]/70 p-5">
                <div className="h-3 w-36 bg-blue-200/10" />
                <div className="h-6 w-2/3 bg-blue-200/10" />
                <div className="h-3 w-1/3 bg-blue-200/10" />
                <div className="h-3 w-full bg-blue-200/10" />
                <div className="h-3 w-4/5 bg-blue-200/10" />
              </div>
            </div>
          ))}
        </div>
      ) : experiences.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center border border-dashed border-blue-300/20 bg-[#0A1427]/40 px-6 text-center">
          <span className="mb-4 text-4xl text-blue-300/50">⌛</span>

          <h2 className="text-lg font-semibold tracking-[0.2em] text-white">
            JOURNEY LOADING
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            No published experience entries yet. Future milestones will appear
            here.
          </p>

          <span className="mt-5 text-[10px] tracking-[0.3em] text-blue-300/50">
            ELJAY STUDIO / CAREER TIMELINE
          </span>
        </div>
      ) : (
        <div className="relative mx-auto max-w-4xl">
          {/* Timeline line */}
          <div className="absolute bottom-8 left-[7px] top-3 w-px bg-gradient-to-b from-cyan-300/70 via-blue-400/30 to-transparent sm:left-[9px]" />

          <div className="space-y-8">
            {experiences.map((item, index) => {
              const isCurrent = getValue(
                item,
                ["is_current", "currently_working"],
                false
              );

              const startDate = getValue(item, ["start_date", "started_at"]);

              const endDate = getValue(item, ["end_date", "ended_at"]);

              const position = getValue(
                item,
                ["position", "job_title", "title"],
                "Experience"
              );

              const company = getValue(
                item,
                ["company", "company_name", "organization"],
                ""
              );

              const description = getValue(
                item,
                ["description", "details"],
                ""
              );

              return (
                <article
                  key={item.id ?? index}
                  className="relative flex gap-5 sm:gap-7"
                >
                  {/* Timeline marker */}
                  <div className="relative z-10 flex shrink-0 flex-col items-center pt-2">
                    <div
                      className={`h-4 w-4 rounded-full border-2 transition-all duration-300 sm:h-5 sm:w-5 ${
                        isCurrent
                          ? "border-cyan-200 bg-cyan-300 shadow-[0_0_16px_rgba(34,211,238,0.7)]"
                          : "border-blue-300/60 bg-[#071020] group-hover:border-cyan-200"
                      }`}
                    />
                  </div>

                  {/* Timeline card */}
                  <div className="group relative mb-1 min-w-0 flex-1 overflow-hidden border border-blue-300/15 bg-[#0A1427]/80 p-5 transition-all duration-500 hover:border-cyan-300/40 hover:bg-[#0C1A30] hover:shadow-[0_10px_35px_rgba(0,170,255,0.08)] sm:p-7">
                    <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                      <span className="text-[10px] tracking-[0.2em] text-blue-200/60">
                        MILESTONE / {String(index + 1).padStart(2, "0")}
                      </span>

                      {isCurrent && (
                        <span className="inline-flex items-center gap-2 border border-cyan-300/25 bg-cyan-300/5 px-3 py-1 text-[9px] tracking-[0.2em] text-cyan-200">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
                          CURRENT
                        </span>
                      )}
                    </div>

                    <p className="mb-3 text-[10px] font-medium tracking-[0.15em] text-cyan-200/70">
                      {formatDate(startDate)}
                      {" — "}
                      {isCurrent
                        ? "Present"
                        : endDate
                        ? formatDate(endDate)
                        : "N/A"}
                    </p>

                    <h2 className="text-xl font-semibold leading-snug tracking-wide text-white transition-colors duration-300 group-hover:text-cyan-200 sm:text-2xl">
                      {position}
                    </h2>

                    {company && (
                      <p className="mt-2 text-sm font-medium tracking-wide text-blue-200/70">
                        {company}
                      </p>
                    )}

                    {description && (
                      <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-400">
                        {description}
                      </p>
                    )}

                    {/* Decorative bottom line */}
                    <div className="mt-6 h-px w-full bg-blue-300/10">
                      <div className="h-px w-0 bg-cyan-300/70 transition-all duration-700 group-hover:w-full" />
                    </div>

                    <span className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-r border-t border-cyan-300/20 transition-all duration-300 group-hover:h-12 group-hover:w-12 group-hover:border-cyan-300/60" />
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </ScreenFrame>
  );
}
