import { useState } from "react";
import ScreenFrame from "../../../components/experience/ScreenFrame";
import { formatDate, getValue } from "../../../hooks/usePortfolioData";

function getEducationDetails(item) {
  return {
    degree: getValue(
      item,
      ["degree", "course", "qualification", "title"],
      "Education"
    ),
    institution: getValue(
      item,
      ["institution", "school", "school_name"],
      "Institution not specified"
    ),
    field: getValue(item, ["field_of_study", "major"], ""),
    isCurrent: getValue(item, ["is_current"], false),
    startDate: getValue(item, ["start_date", "start_year"]),
    endDate: getValue(item, ["end_date", "end_year"]),
    description: getValue(item, ["description", "details"], ""),
  };
}

function FolderCard({ item, index, onClick }) {
  const details = getEducationDetails(item);

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`Open academic record: ${details.degree}`}
      className="group relative block w-full text-left transition-all duration-300 hover:-translate-y-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
    >
      {/* Folder tab */}
      <div className="relative ml-3 h-7 w-32 rounded-t-lg border border-[#9a784b] border-b-0 bg-[#c6a875] shadow-[2px_-2px_5px_rgba(0,0,0,0.2)]">
        <span className="absolute left-3 top-2 font-mono text-[8px] font-bold tracking-widest text-[#624b2e]">
          FILE / {String(index + 1).padStart(3, "0")}
        </span>
      </div>

      {/* Folder body */}
      <div className="relative -mt-px min-h-[270px] overflow-hidden rounded-sm border border-[#a88b5e] bg-[#d9c49a] p-5 shadow-[4px_9px_15px_rgba(0,0,0,0.35)] transition-all duration-300 group-hover:shadow-[7px_14px_22px_rgba(0,0,0,0.5)] sm:p-6">
        {/* Paper texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: `
              repeating-linear-gradient(
                0deg,
                transparent,
                transparent 5px,
                rgba(94,68,34,0.12) 6px
              ),
              radial-gradient(rgba(90,65,35,0.18) 0.5px, transparent 0.5px)
            `,
            backgroundSize: "100% 100%, 5px 5px",
          }}
        />

        {/* Folded corner */}
        <div className="absolute right-0 top-0 h-8 w-8 border-b border-l border-[#a68a60] bg-[#c6ad7e] shadow-[-2px_2px_4px_rgba(0,0,0,0.12)]" />

        <div className="relative">
          {/* Archive label */}
          <div className="mb-5 flex items-start justify-between gap-3 border-b border-[#8c714b]/40 pb-4">
            <div>
              <p className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#705638]">
                ELJAY STUDIO
              </p>
              <p className="mt-1 font-mono text-[8px] tracking-widest text-[#907650]">
                ACADEMIC ARCHIVES
              </p>
            </div>

            <div className="rotate-[-7deg] border-2 border-[#8d3930]/60 px-2 py-1">
              <span className="font-mono text-[8px] font-bold tracking-widest text-[#8d3930]">
                {details.isCurrent ? "ACTIVE" : "FILED"}
              </span>
            </div>
          </div>

          {/* Record details */}
          <p className="font-mono text-[9px] tracking-widest text-[#806746]">
            ACADEMIC QUALIFICATION
          </p>

          <h2 className="mt-2 font-serif text-[23px] font-bold leading-tight text-[#30271c] sm:text-2xl">
            {details.degree}
          </h2>

          <p className="mt-3 font-serif text-sm italic leading-6 text-[#70583a]">
            {details.institution}
          </p>

          {details.field && (
            <div className="mt-5 border-l-2 border-[#947044] pl-3">
              <p className="font-mono text-[8px] tracking-widest text-[#947044]">
                FIELD OF STUDY
              </p>
              <p className="mt-1 text-xs font-medium text-[#493b2b]">
                {details.field}
              </p>
            </div>
          )}

          {/* Period */}
          <div className="mt-6 border-t border-[#92764e]/40 pt-4">
            <p className="font-mono text-[8px] tracking-widest text-[#907650]">
              PERIOD OF STUDY
            </p>
            <p className="mt-2 font-mono text-[10px] font-semibold text-[#493b2b]">
              {details.startDate ? formatDate(details.startDate) : "N/A"}
              {" — "}
              {details.isCurrent
                ? "PRESENT"
                : details.endDate
                ? formatDate(details.endDate)
                : "N/A"}
            </p>
          </div>

          {/* Footer */}
          <div className="mt-5 flex items-center justify-between border-t border-[#92764e]/30 pt-3">
            <span className="font-mono text-[8px] tracking-widest text-[#92764e]">
              RECORD NO. {String(index + 1).padStart(3, "0")}
            </span>

            <span className="font-mono text-[9px] font-bold text-[#704b2c] transition-transform group-hover:translate-x-1">
              OPEN FILE →
            </span>
          </div>
        </div>

        {/* Paper clip decoration */}
        <div className="pointer-events-none absolute right-5 top-10 h-12 w-5 rotate-[12deg] rounded-full border-2 border-[#8c8c83]/80 opacity-70" />
      </div>
    </button>
  );
}

function ArchiveDrawer({ education, onSelect }) {
  return (
    <div className="relative overflow-hidden border-[9px] border-[#443020] bg-[#61452f] shadow-[0_15px_40px_rgba(0,0,0,0.55)] sm:border-[14px]">
      {/* Wooden cabinet header */}
      <div className="relative border-b-[5px] border-[#3c281b] bg-gradient-to-b from-[#795438] to-[#563923] px-5 py-5 shadow-lg sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[9px] tracking-[0.25em] text-[#d3b98e]/70">
              INSTITUTIONAL RECORDS DEPARTMENT
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold tracking-wide text-[#f0dfbf] sm:text-3xl">
              Academic Archives
            </h2>
          </div>

          <div className="border border-[#d3b98e]/30 bg-black/10 px-4 py-2 text-right">
            <p className="font-mono text-[8px] tracking-widest text-[#d3b98e]/60">
              TOTAL RECORDS
            </p>
            <p className="font-mono text-xl font-bold text-[#ead5ae]">
              {String(education.length).padStart(2, "0")}
            </p>
          </div>
        </div>
      </div>

      {/* Cabinet interior */}
      <div
        className="relative grid grid-cols-1 gap-7 bg-[#806044] p-5 sm:grid-cols-2 sm:gap-9 sm:p-8 xl:grid-cols-3"
        style={{
          backgroundImage: `
            repeating-linear-gradient(
              90deg,
              rgba(40,20,8,0.12) 0px,
              transparent 2px,
              transparent 9px
            ),
            linear-gradient(135deg, #806044, #67472e)
          `,
        }}
      >
        {/* Shelf lines */}
        <div className="pointer-events-none absolute inset-x-0 top-1/2 hidden h-3 bg-[#4b3020] shadow-[0_4px_8px_rgba(0,0,0,0.35)] sm:block" />

        {education.map((item, index) => (
          <div key={item.id ?? index} className="relative z-10">
            <FolderCard
              item={item}
              index={index}
              onClick={() => onSelect(item)}
            />
          </div>
        ))}
      </div>

      {/* Cabinet bottom */}
      <div className="flex items-center justify-between border-t-4 border-[#3d291b] bg-gradient-to-b from-[#765135] to-[#4c3220] px-5 py-3">
        <span className="font-mono text-[8px] tracking-[0.2em] text-[#dfc39a]/60">
          REGISTRAR / ARCHIVE SECTION 05
        </span>
        <span className="font-mono text-[8px] tracking-widest text-[#dfc39a]/60">
          ELJAY STUDIO
        </span>
      </div>
    </div>
  );
}

function RecordModal({ item, index, onClose }) {
  const details = getEducationDetails(item);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020713]/85 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="education-record-title"
        className="relative max-h-[85vh] w-full max-w-2xl overflow-y-auto border-[7px] border-[#795638] bg-[#d9c49a] p-5 shadow-[0_25px_80px_rgba(0,0,0,0.7)] sm:border-[10px] sm:p-9"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Paper texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent, transparent 5px, rgba(94,68,34,0.12) 6px)",
          }}
        />

        <div className="relative">
          {/* Document header */}
          <div className="flex items-start justify-between gap-4 border-b-2 border-[#92764e]/50 pb-5">
            <div>
              <p className="font-mono text-[9px] font-bold tracking-[0.25em] text-[#806746]">
                ELJAY STUDIO
              </p>
              <h3 className="mt-1 font-serif text-xl font-bold text-[#30271c]">
                Academic Record
              </h3>
              <p className="mt-1 font-mono text-[8px] tracking-widest text-[#907650]">
                PERSONNEL ARCHIVE / RECORD {String(index + 1).padStart(3, "0")}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close academic record"
              className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#92764e]/50 text-xl text-[#574632] transition-colors hover:bg-[#c6ad7e]"
            >
              ×
            </button>
          </div>

          {/* Status stamp */}
          <div className="my-7 flex justify-end">
            <div className="rotate-[-7deg] border-[3px] border-[#8d3930]/60 px-4 py-2">
              <p className="font-mono text-xs font-black tracking-[0.2em] text-[#8d3930]">
                {details.isCurrent ? "CURRENT STUDENT" : "ARCHIVED RECORD"}
              </p>
            </div>
          </div>

          {/* Main information */}
          <p className="font-mono text-[9px] tracking-widest text-[#907650]">
            QUALIFICATION / PROGRAM
          </p>

          <h2
            id="education-record-title"
            className="mt-2 font-serif text-3xl font-bold leading-tight text-[#30271c] sm:text-4xl"
          >
            {details.degree}
          </h2>

          <p className="mt-4 font-serif text-lg italic text-[#70583a]">
            {details.institution}
          </p>

          {details.field && (
            <div className="mt-7 border-l-[3px] border-[#947044] bg-[#cbb58a]/40 px-4 py-3">
              <p className="font-mono text-[9px] tracking-widest text-[#806746]">
                FIELD OF STUDY
              </p>
              <p className="mt-2 text-sm font-semibold text-[#493b2b]">
                {details.field}
              </p>
            </div>
          )}

          {/* Study period */}
          <div className="mt-7 grid grid-cols-2 gap-4 border-y border-[#92764e]/40 py-5">
            <div>
              <p className="font-mono text-[8px] tracking-widest text-[#907650]">
                START DATE
              </p>
              <p className="mt-2 text-sm font-semibold text-[#493b2b]">
                {details.startDate ? formatDate(details.startDate) : "N/A"}
              </p>
            </div>

            <div>
              <p className="font-mono text-[8px] tracking-widest text-[#907650]">
                END DATE
              </p>
              <p className="mt-2 text-sm font-semibold text-[#493b2b]">
                {details.isCurrent
                  ? "Present"
                  : details.endDate
                  ? formatDate(details.endDate)
                  : "N/A"}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="mt-7">
            <p className="mb-3 font-mono text-[9px] tracking-widest text-[#907650]">
              ADDITIONAL INFORMATION
            </p>
            <p className="whitespace-pre-line text-sm leading-8 text-[#554b3c]">
              {details.description ||
                "No additional information available for this academic record."}
            </p>
          </div>

          {/* Document footer */}
          <div className="mt-9 border-t border-[#92764e]/40 pt-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <p className="font-serif text-sm italic text-[#70583a]">
                  Academic Archive
                </p>
                <p className="mt-1 font-mono text-[8px] tracking-widest text-[#907650]">
                  ELJAY STUDIO / 2026
                </p>
              </div>

              <p className="font-mono text-[8px] tracking-widest text-[#907650]">
                END OF RECORD
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default function EducationScreen({ education = [], loading }) {
  const [selectedRecord, setSelectedRecord] = useState(null);

  const selectedIndex = selectedRecord
    ? education.findIndex((item) => item.id === selectedRecord.id)
    : -1;

  return (
    <ScreenFrame
      number="05"
      eyebrow="WHERE IT BEGAN"
      title="EDUCATION"
      description="Every chapter of learning leaves a record. Explore the academic archives and the institutions that shaped my journey."
      backgroundVideo="/videos/sections/education.mp4"
    >
      {loading ? (
        <div className="border-[10px] border-[#513820] bg-[#806044] p-5 sm:p-8">
          <div className="mb-7 h-16 animate-pulse bg-[#5e422c]" />

          <div className="grid grid-cols-1 gap-7 sm:grid-cols-2 xl:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="min-h-[260px] animate-pulse bg-[#d9c49a] p-6"
              >
                <div className="mb-7 h-4 w-28 bg-[#b59b6d]" />
                <div className="mb-4 h-7 w-3/4 bg-[#b59b6d]" />
                <div className="mb-7 h-4 w-1/2 bg-[#b59b6d]" />
                <div className="h-3 w-full bg-[#b59b6d]" />
              </div>
            ))}
          </div>
        </div>
      ) : education.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center border border-dashed border-blue-300/20 bg-[#0A1427]/60 px-6 text-center">
          <span className="mb-4 text-4xl text-blue-300/50">⌑</span>

          <h2 className="text-lg font-semibold tracking-[0.2em] text-white">
            RECORDS NOT FOUND
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            No published education records yet. Academic milestones will appear
            in the archives.
          </p>

          <span className="mt-5 font-mono text-[10px] tracking-[0.3em] text-blue-300/50">
            ELJAY STUDIO / ACADEMIC ARCHIVE
          </span>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] tracking-[0.22em] text-cyan-200/70">
                REGISTRAR'S OFFICE
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Select a folder to inspect its academic record.
              </p>
            </div>

            <span className="border border-amber-200/20 bg-amber-950/20 px-3 py-2 font-mono text-[9px] tracking-widest text-amber-100/70">
              {education.length} ARCHIVED FILES
            </span>
          </div>

          <ArchiveDrawer education={education} onSelect={setSelectedRecord} />

          <div className="flex flex-wrap items-center justify-between gap-2 text-[9px] tracking-[0.15em] text-slate-500">
            <span>ACADEMIC HISTORY / SECTION 05</span>
            <span>SELECT A FOLDER TO VIEW DETAILS</span>
          </div>
        </div>
      )}

      {selectedRecord && (
        <RecordModal
          item={selectedRecord}
          index={selectedIndex >= 0 ? selectedIndex : 0}
          onClose={() => setSelectedRecord(null)}
        />
      )}
    </ScreenFrame>
  );
}
