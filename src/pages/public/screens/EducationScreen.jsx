import ScreenFrame from "../../../components/experience/ScreenFrame";
import { formatDate, getValue } from "../../../hooks/usePortfolioData";

export default function EducationScreen({ education = [], loading }) {
  return (
    <ScreenFrame
      number="05"
      eyebrow="WHERE IT BEGAN"
      title="EDUCATION"
      description="Academic background and continuous learning."
      backgroundVideo="/videos/sections/education.mp4"
    >
      {loading ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {[1, 2].map((item) => (
            <div
              key={item}
              className="animate-pulse border border-blue-300/10 bg-[#0A1427]/70 p-6"
            >
              <div className="mb-6 h-3 w-32 bg-blue-200/10" />
              <div className="mb-4 h-6 w-3/4 bg-blue-200/10" />
              <div className="mb-6 h-3 w-1/2 bg-blue-200/10" />
              <div className="mb-3 h-3 w-full bg-blue-200/10" />
              <div className="h-3 w-2/3 bg-blue-200/10" />
            </div>
          ))}
        </div>
      ) : education.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center border border-dashed border-blue-300/20 bg-[#0A1427]/40 px-6 text-center">
          <span className="mb-4 text-4xl text-blue-300/50">⌑</span>

          <h2 className="text-lg font-semibold tracking-[0.2em] text-white">
            RECORDS NOT FOUND
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            No published education records yet. Academic milestones will appear
            here.
          </p>

          <span className="mt-5 text-[10px] tracking-[0.3em] text-blue-300/50">
            ELJAY STUDIO / ACADEMIC ARCHIVE
          </span>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          {education.map((item, index) => {
            const degree = getValue(
              item,
              ["degree", "course", "qualification", "title"],
              "Education"
            );

            const institution = getValue(
              item,
              ["institution", "school", "school_name"],
              "Institution not specified"
            );

            const field = getValue(item, ["field_of_study", "major"], "");

            const isCurrent = getValue(item, ["is_current"], false);

            const startDate = getValue(item, ["start_date", "start_year"]);

            const endDate = getValue(item, ["end_date", "end_year"]);

            const description = getValue(item, ["description", "details"], "");

            return (
              <article
                key={item.id ?? index}
                className="group relative overflow-hidden border border-blue-300/15 bg-[#0A1427]/80 p-5 transition-all duration-500 hover:-translate-y-1 hover:border-cyan-300/40 hover:shadow-[0_12px_35px_rgba(0,170,255,0.08)] sm:p-7"
              >
                {/* Decorative background */}
                <div className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full border border-blue-300/[0.07] transition-transform duration-700 group-hover:scale-125" />

                <div className="relative">
                  {/* Record header */}
                  <div className="mb-7 flex items-start justify-between gap-4">
                    <div>
                      <div className="mb-3 flex items-center gap-3">
                        <span className="h-px w-7 bg-cyan-300/70" />
                        <span className="text-[10px] tracking-[0.25em] text-blue-200/50">
                          ACADEMIC RECORD / {String(index + 1).padStart(2, "0")}
                        </span>
                      </div>

                      <span className="text-[10px] tracking-[0.2em] text-slate-500">
                        ELJAY STUDIO ARCHIVE
                      </span>
                    </div>

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-blue-300/20 bg-blue-300/5 text-xl text-cyan-200/70 transition-all duration-300 group-hover:border-cyan-300/50 group-hover:text-cyan-200">
                      <span aria-hidden="true">⌑</span>
                    </div>
                  </div>

                  {/* Academic details */}
                  <h2 className="text-xl font-semibold leading-snug tracking-wide text-white transition-colors duration-300 group-hover:text-cyan-200 sm:text-2xl">
                    {degree}
                  </h2>

                  <p className="mt-3 text-sm font-medium leading-6 text-blue-200/80">
                    {institution}
                  </p>

                  {field && (
                    <div className="mt-5 border-l-2 border-cyan-300/40 pl-3">
                      <span className="text-[9px] tracking-[0.2em] text-slate-500">
                        FIELD OF STUDY
                      </span>

                      <p className="mt-1 text-sm text-slate-300">{field}</p>
                    </div>
                  )}

                  {/* Date information */}
                  <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-y border-blue-300/10 py-4">
                    <div>
                      <span className="block text-[9px] tracking-[0.2em] text-slate-500">
                        PERIOD OF STUDY
                      </span>

                      <p className="mt-2 text-xs font-medium tracking-wide text-slate-300">
                        {startDate ? formatDate(startDate) : "N/A"}
                        {" — "}
                        {isCurrent
                          ? "Present"
                          : endDate
                          ? formatDate(endDate)
                          : "N/A"}
                      </p>
                    </div>

                    {isCurrent && (
                      <span className="inline-flex items-center gap-2 border border-cyan-300/25 bg-cyan-300/5 px-3 py-2 text-[9px] tracking-[0.15em] text-cyan-200">
                        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
                        CURRENTLY STUDYING
                      </span>
                    )}
                  </div>

                  {/* Description */}
                  {description && (
                    <p className="mt-5 whitespace-pre-line text-sm leading-7 text-slate-400">
                      {description}
                    </p>
                  )}

                  {/* Decorative footer */}
                  <div className="mt-6 flex items-center justify-between">
                    <span className="text-[9px] tracking-[0.2em] text-slate-600">
                      VERIFIED ACADEMIC ENTRY
                    </span>

                    <span className="text-xs text-cyan-300/50 transition-transform duration-300 group-hover:translate-x-1">
                      ◇
                    </span>
                  </div>
                </div>

                <div className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-cyan-300/70 transition-all duration-700 group-hover:w-full" />
                <div className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-r border-t border-cyan-300/25 transition-all duration-300 group-hover:h-12 group-hover:w-12 group-hover:border-cyan-300/60" />
              </article>
            );
          })}
        </div>
      )}
    </ScreenFrame>
  );
}
