import { useState } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import ScreenFrame from "../../../components/experience/ScreenFrame";
import { formatDate, getValue } from "../../../hooks/usePortfolioData";

function getExperienceDetails(item) {
  const isCurrent = getValue(item, ["is_current", "currently_working"], false);

  const startDate = getValue(item, ["start_date", "started_at"]);
  const endDate = getValue(item, ["end_date", "ended_at"]);

  return {
    isCurrent,
    startDate,
    endDate,
    position: getValue(item, ["position", "job_title", "title"], "Experience"),
    company: getValue(item, ["company", "company_name", "organization"], ""),
    description: getValue(item, ["description", "details"], ""),
    location: getValue(item, ["location"], ""),
    employmentType: getValue(item, ["employment_type"], ""),
    imageUrl: getValue(item, ["image_url"], ""),
  };
}

function EvidenceCard({ item, index, selected, onClick }) {
  const details = getExperienceDetails(item);
  const rotation = index % 2 === 0 ? "-1.2deg" : "1.1deg";

  return (
    <article
      className="absolute z-10"
      style={{
        left: `${100 + index * 420}px`,
        top: index % 2 === 0 ? "115px" : "410px",
        width: "300px",
      }}
    >
      {/* Metal push pin */}
      <div className="pointer-events-none absolute -top-[13px] left-1/2 z-30 -translate-x-1/2">
        <div className="relative h-7 w-7">
          <div className="absolute left-1/2 top-3 h-3 w-3 -translate-x-1/2 rounded-full bg-[#282828] shadow-[2px_3px_3px_rgba(0,0,0,0.6)]" />
          <div className="absolute left-1/2 top-0 h-4 w-4 -translate-x-1/2 rounded-full border border-white/30 bg-gradient-to-br from-[#e6e6e6] via-[#777] to-[#252525] shadow-[1px_2px_4px_rgba(0,0,0,0.65)]" />
          <div className="absolute left-[9px] top-[2px] h-1 w-1 rounded-full bg-white/80" />
        </div>
      </div>

      <button
        type="button"
        onClick={onClick}
        aria-label={`View ${details.position} at ${
          details.company || "this experience"
        }`}
        className={`group relative block w-full text-left transition-all duration-300 hover:z-20 hover:scale-[1.045] hover:!rotate-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#755037] ${
          selected ? "z-20 scale-[1.035]" : ""
        }`}
        style={{
          transform: `rotate(${rotation})`,
        }}
      >
        <div
          className={`relative min-h-[255px] overflow-hidden border border-[#c8b99b] bg-[#e7dcc3] p-5 text-[#29251f] shadow-[4px_8px_13px_rgba(0,0,0,0.4)] transition-shadow duration-300 group-hover:shadow-[7px_12px_20px_rgba(0,0,0,0.55)] ${
            selected ? "ring-2 ring-red-700/70" : ""
          }`}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-[0.18]"
            style={{
              backgroundImage:
                "repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(90,65,35,0.12) 5px)",
            }}
          />

          <div className="relative">
            <div className="mb-4 flex items-start justify-between gap-2 border-b border-[#8b785b]/40 pb-3">
              <div>
                <p className="font-mono text-[9px] tracking-[0.22em] text-[#76644a]">
                  ELJAY STUDIO / PERSONNEL FILE
                </p>
                <p className="mt-1 font-mono text-[10px] text-[#8a7658]">
                  EVIDENCE NO. {String(index + 1).padStart(3, "0")}
                </p>
              </div>

              {details.isCurrent && (
                <span className="shrink-0 border border-red-800/50 bg-red-900/10 px-2 py-1 font-mono text-[8px] font-bold tracking-wider text-red-900">
                  CURRENT
                </span>
              )}
            </div>

            <p className="mb-2 font-mono text-[10px] font-semibold tracking-wide text-[#806b4c]">
              {formatDate(details.startDate)} —{" "}
              {details.isCurrent
                ? "PRESENT"
                : details.endDate
                ? formatDate(details.endDate)
                : "N/A"}
            </p>

            <h2 className="font-serif text-[23px] font-bold leading-tight text-[#28241e]">
              {details.position}
            </h2>

            {details.company && (
              <p className="mt-2 font-serif text-sm italic text-[#745c3d]">
                {details.company}
              </p>
            )}

            {/* Uploaded proof photo */}
            {details.imageUrl && (
              <div className="mt-4 border border-[#a18d6b] bg-[#d4c6a9] p-2 shadow-sm">
                <div className="relative overflow-hidden">
                  <img
                    src={details.imageUrl}
                    alt={`Proof of ${details.position} at ${details.company}`}
                    loading="lazy"
                    className="h-[145px] w-full object-cover sepia-[0.12] transition duration-500 group-hover:sepia-0"
                  />

                  <span className="absolute bottom-2 right-2 bg-[#211b15]/85 px-2 py-1 font-mono text-[8px] tracking-wider text-[#eee1c8]">
                    PHOTO EVIDENCE
                  </span>
                </div>
              </div>
            )}

            {details.description && (
              <p className="mt-4 line-clamp-3 whitespace-pre-line text-[11px] leading-[1.8] text-[#554b3c]">
                {details.description}
              </p>
            )}

            <div className="mt-5 flex items-center justify-between border-t border-[#8b785b]/40 pt-3">
              <span className="font-mono text-[8px] tracking-[0.18em] text-[#8a7658]">
                CONFIDENTIAL RECORD
              </span>
              <span className="font-mono text-[9px] font-bold text-red-900 transition-colors group-hover:text-red-600">
                INSPECT FILE →
              </span>
            </div>
          </div>

          <div className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-l border-t border-[#b9a98a] bg-[#d2c4a7]" />
        </div>
      </button>
    </article>
  );
}

function EvidenceBoard({ experiences, selectedId, onSelect }) {
  const boardWidth = Math.max(1000, experiences.length * 420 + 180);
  const boardHeight = 780;

  const pins = experiences.map((_, index) => ({
    x: 250 + index * 420,
    y: index % 2 === 0 ? 128 : 423,
  }));

  return (
    <div className="relative overflow-hidden border-[9px] border-[#51321f] bg-[#65442d] shadow-[0_18px_45px_rgba(0,0,0,0.6),inset_0_0_12px_rgba(0,0,0,0.7)] sm:border-[14px]">
      <div className="pointer-events-none absolute inset-0 z-20 border border-[#c18a55]/30" />

      <div className="overflow-x-auto overscroll-x-contain">
        <div
          className="relative"
          style={{
            width: `${boardWidth}px`,
            height: `${boardHeight}px`,
            backgroundColor: "#98734e",
            backgroundImage: `
              radial-gradient(ellipse at 20% 30%, rgba(55,30,13,0.16), transparent 40%),
              radial-gradient(ellipse at 80% 70%, rgba(40,20,8,0.2), transparent 45%),
              repeating-linear-gradient(90deg, rgba(75,45,23,0.10) 0px, transparent 2px, transparent 7px),
              repeating-linear-gradient(0deg, rgba(255,220,170,0.04) 0px, transparent 2px, transparent 5px)
            `,
          }}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(#4b321f 0.65px, transparent 0.65px)",
              backgroundSize: "8px 8px",
            }}
          />

          {/* Board title */}
          <div className="absolute left-8 top-7 z-10 rotate-[-1deg] border border-[#d2c3a2]/30 bg-[#e2d5b9] px-5 py-3 shadow-md">
            <p className="font-mono text-[10px] font-bold tracking-[0.25em] text-[#51402c]">
              CASE FILE / 004
            </p>
            <h2 className="mt-1 font-serif text-xl font-bold tracking-wide text-[#29231c]">
              THE JOURNEY
            </h2>
            <p className="mt-1 font-mono text-[8px] tracking-widest text-[#806b4c]">
              CAREER INVESTIGATION RECORD
            </p>
          </div>

          {/* Red investigative strings */}
          <svg
            className="pointer-events-none absolute inset-0 z-[5]"
            width={boardWidth}
            height={boardHeight}
            viewBox={`0 0 ${boardWidth} ${boardHeight}`}
            fill="none"
            aria-hidden="true"
          >
            {pins.slice(0, -1).map((pin, index) => {
              const next = pins[index + 1];
              const midX = (pin.x + next.x) / 2;
              const curve = index % 2 === 0 ? -85 : 85;

              const path = `M ${pin.x} ${pin.y} C ${midX} ${
                pin.y + curve
              }, ${midX} ${next.y - curve}, ${next.x} ${next.y}`;

              return (
                <g key={index}>
                  <path
                    d={path}
                    stroke="#381510"
                    strokeWidth="5"
                    opacity="0.35"
                    transform="translate(1 3)"
                  />
                  <path
                    d={path}
                    stroke="#711f1b"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                  />
                  <path
                    d={path}
                    stroke="#c16b57"
                    strokeWidth="0.7"
                    strokeLinecap="round"
                    strokeDasharray="2 5"
                    opacity="0.65"
                  />
                </g>
              );
            })}
          </svg>

          {experiences.map((item, index) => (
            <EvidenceCard
              key={item.id ?? index}
              item={item}
              index={index}
              selected={selectedId === (item.id ?? index)}
              onClick={() => onSelect(item)}
            />
          ))}

          <div className="absolute bottom-7 left-8 z-10 rotate-[-2deg] border border-[#c7b28c]/50 bg-[#d9c9a8] px-4 py-2 shadow-md">
            <p className="font-mono text-[9px] tracking-widest text-[#5e4930]">
              {String(experiences.length).padStart(2, "0")} RECORDS CONNECTED
            </p>
          </div>

          <div className="absolute bottom-8 right-10 z-10 rotate-[2deg] font-mono text-[9px] tracking-widest text-[#e4c9a6]/70">
            FOLLOW THE THREAD →
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ExperienceScreen({ experiences = [], loading }) {
  const [selectedExperience, setSelectedExperience] = useState(null);

  const selectedDetails = selectedExperience
    ? getExperienceDetails(selectedExperience)
    : null;

  return (
    <ScreenFrame
      number="04"
      eyebrow="THE JOURNEY SO FAR"
      title="EXPERIENCE"
      description="Every experience leaves a mark. Follow the connections and explore the milestones that shaped my journey."
      backgroundVideo="/videos/sections/experience.mp4"
    >
      {loading ? (
        <div className="flex min-h-[350px] items-center justify-center border border-blue-300/10 bg-[#0A1427]/70">
          <div className="text-center">
            <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-2 border-blue-300/20 border-t-cyan-300" />
            <p className="font-mono text-xs tracking-[0.2em] text-cyan-200/70">
              RETRIEVING CASE FILES...
            </p>
          </div>
        </div>
      ) : experiences.length === 0 ? (
        <div className="flex min-h-[300px] flex-col items-center justify-center border border-dashed border-blue-300/20 bg-[#0A1427]/60 px-6 text-center">
          <span className="mb-4 text-4xl text-blue-300/50">⌛</span>
          <h2 className="text-lg font-semibold tracking-[0.2em] text-white">
            NO EVIDENCE FOUND
          </h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-slate-400">
            No published experience entries yet. Future milestones will appear
            on this board.
          </p>
          <span className="mt-5 font-mono text-[10px] tracking-[0.3em] text-blue-300/50">
            ELJAY STUDIO / CASE 004
          </span>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[9px] tracking-[0.2em] text-cyan-200/70">
                INVESTIGATION BOARD
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Select a pinned record to inspect its details.
              </p>
            </div>

            <span className="border border-red-300/20 bg-red-950/30 px-3 py-2 font-mono text-[9px] tracking-widest text-red-200/80">
              {experiences.length} CONNECTED RECORDS
            </span>
          </div>

          <EvidenceBoard
            experiences={experiences}
            selectedId={selectedExperience?.id ?? null}
            onSelect={setSelectedExperience}
          />

          <div className="flex items-center justify-between gap-3 text-[9px] tracking-[0.15em] text-slate-500">
            <span>← SCROLL TO EXPLORE THE BOARD →</span>
            <span className="hidden sm:inline">
              RED THREADS CONNECT EACH MILESTONE
            </span>
          </div>
        </div>
      )}

      {/* Experience detail dossier */}
      {selectedExperience && selectedDetails && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020713]/85 p-4 backdrop-blur-sm"
          onClick={() => setSelectedExperience(null)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="experience-detail-title"
            className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#bba27c]/40 bg-[#e7dcc3] p-6 text-[#29251f] shadow-[0_25px_80px_rgba(0,0,0,0.7)] sm:p-9"
            onClick={(event) => event.stopPropagation()}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-[0.15]"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(0deg, transparent, transparent 4px, rgba(90,65,35,0.12) 5px)",
              }}
            />

            <div className="relative">
              <div className="mb-7 flex items-start justify-between gap-4 border-b border-[#8b785b]/40 pb-4">
                <div>
                  <p className="font-mono text-[9px] tracking-[0.25em] text-[#806b4c]">
                    ELJAY STUDIO / PERSONNEL ARCHIVE
                  </p>
                  <p className="mt-2 font-mono text-[10px] text-red-900">
                    CONFIDENTIAL EXPERIENCE RECORD
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedExperience(null)}
                  className="flex h-9 w-9 shrink-0 items-center justify-center border border-[#8b785b]/40 text-xl text-[#574632] transition-colors hover:bg-[#d2c4a7]"
                  aria-label="Close experience details"
                >
                  <X size={18} />
                </button>
              </div>

              <p className="mb-3 font-mono text-[10px] tracking-wide text-[#806b4c]">
                {formatDate(selectedDetails.startDate)} —{" "}
                {selectedDetails.isCurrent
                  ? "PRESENT"
                  : selectedDetails.endDate
                  ? formatDate(selectedDetails.endDate)
                  : "N/A"}
              </p>

              <h2
                id="experience-detail-title"
                className="font-serif text-3xl font-bold leading-tight sm:text-4xl"
              >
                {selectedDetails.position}
              </h2>

              {selectedDetails.company && (
                <p className="mt-3 font-serif text-lg italic text-[#745c3d]">
                  {selectedDetails.company}
                </p>
              )}

              {selectedDetails.isCurrent && (
                <span className="mt-5 inline-block border border-red-800/40 bg-red-900/10 px-3 py-1 font-mono text-[9px] tracking-widest text-red-900">
                  CURRENT EXPERIENCE
                </span>
              )}

              {(selectedDetails.location || selectedDetails.employmentType) && (
                <div className="mt-4 flex flex-wrap gap-3 font-mono text-[10px] text-[#806b4c]">
                  {selectedDetails.location && (
                    <span>{selectedDetails.location}</span>
                  )}
                  {selectedDetails.employmentType && (
                    <span>{selectedDetails.employmentType}</span>
                  )}
                </div>
              )}

              {/* Full proof image */}
              {selectedDetails.imageUrl && (
                <div className="my-7 border border-[#a18d6b] bg-[#d4c6a9] p-3 shadow-md">
                  <div className="mb-3 flex items-center gap-2 border-b border-[#8b785b]/30 pb-3">
                    <ImageIcon size={15} className="text-[#745c3d]" />
                    <p className="font-mono text-[9px] font-bold tracking-[0.2em] text-[#745c3d]">
                      PHOTOGRAPHIC EVIDENCE
                    </p>
                  </div>

                  <img
                    src={selectedDetails.imageUrl}
                    alt={`Experience proof: ${selectedDetails.position}`}
                    className="max-h-[420px] w-full bg-[#c5b594] object-contain"
                  />

                  <p className="mt-3 text-center font-mono text-[9px] tracking-wider text-[#806b4c]">
                    ARCHIVED PERSONNEL PHOTOGRAPH
                  </p>
                </div>
              )}

              <div className="my-7 h-px bg-[#8b785b]/40" />

              <p className="whitespace-pre-line text-sm leading-8 text-[#554b3c]">
                {selectedDetails.description ||
                  "No additional details available for this record."}
              </p>

              <div className="mt-9 border-t border-[#8b785b]/40 pt-4">
                <p className="font-mono text-[9px] tracking-[0.2em] text-[#806b4c]">
                  END OF PERSONNEL RECORD
                </p>
              </div>
            </div>
          </section>
        </div>
      )}
    </ScreenFrame>
  );
}
