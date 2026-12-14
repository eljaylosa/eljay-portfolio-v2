import ScreenFrame from "../../../components/experience/ScreenFrame";
import { formatDate, getValue } from "../../../hooks/usePortfolioData";

export default function CertificatesScreen({ certificates = [], loading }) {
  return (
    <ScreenFrame
      number="06"
      eyebrow="PROOF OF PROGRESS"
      title="CERTIFICATES"
      description="Certifications and completed learning programs."
      backgroundVideo="/videos/sections/certificates.mp4"
    >
      {loading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3].map((item) => (
            <div
              key={item}
              className="animate-pulse overflow-hidden border border-blue-300/10 bg-blue-400/[0.03]"
            >
              <div className="aspect-[16/10] bg-blue-300/[0.08]" />
              <div className="space-y-4 p-6">
                <div className="h-2 w-24 rounded bg-blue-300/10" />
                <div className="h-5 w-3/4 rounded bg-blue-300/10" />
                <div className="h-3 w-1/2 rounded bg-blue-300/10" />
              </div>
            </div>
          ))}
        </div>
      ) : certificates.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center border border-dashed border-blue-300/20 bg-blue-400/[0.025] px-6 text-center">
          <div className="mb-5 flex h-14 w-14 items-center justify-center border border-blue-300/20 bg-blue-400/[0.06] text-2xl text-cyan-300">
            ◇
          </div>

          <p className="text-xs font-bold tracking-[0.25em] text-slate-300">
            NO CERTIFICATES FOUND
          </p>

          <p className="mt-3 max-w-sm text-sm leading-6 text-slate-500">
            No published certificates yet. Check back later for new achievements
            and completed learning programs.
          </p>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((item, index) => {
            const image = getValue(item, [
              "image_url",
              "certificate_image_url",
              "image_path",
              "thumbnail_url",
            ]);

            const url = getValue(item, [
              "certificate_url",
              "file_url",
              "credential_url",
              "url",
            ]);

            const title = getValue(
              item,
              ["title", "name", "certificate_name"],
              "Certificate"
            );

            const issuer = getValue(item, [
              "issuing_organization",
              "issuer",
              "organization",
              "provider",
            ]);

            const issueDate = formatDate(
              getValue(item, ["issue_date", "date_issued"])
            );

            return (
              <article
                key={item.id}
                className="group relative flex flex-col overflow-hidden border border-blue-300/15 bg-[#0A1427]/80 transition-all duration-500 hover:-translate-y-1 hover:border-cyan-300/40 hover:bg-[#0D1B32] hover:shadow-[0_15px_50px_rgba(37,99,235,0.10)]"
                style={{
                  animation: "certificateReveal 600ms ease both",
                  animationDelay: `${index * 90}ms`,
                }}
              >
                {/* Top accent */}
                <div className="absolute left-0 top-0 z-10 h-[2px] w-0 bg-gradient-to-r from-blue-500 to-cyan-300 transition-all duration-500 group-hover:w-full" />

                {/* Certificate image */}
                <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden border-b border-blue-300/10 bg-[#080F1E]">
                  {image ? (
                    <>
                      <img
                        src={image}
                        alt={title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      />

                      <div className="absolute inset-0 bg-gradient-to-t from-[#050B18]/70 via-transparent to-transparent" />
                    </>
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.12),transparent_70%)]">
                      <div className="flex h-16 w-16 items-center justify-center border border-cyan-300/25 text-3xl text-cyan-300/70">
                        ◇
                      </div>

                      <span className="mt-4 text-[9px] tracking-[0.3em] text-slate-600">
                        CERTIFICATE RECORD
                      </span>
                    </div>
                  )}

                  <span className="absolute left-4 top-4 border border-cyan-300/20 bg-[#050B18]/80 px-3 py-1.5 text-[8px] font-bold tracking-[0.2em] text-cyan-300 backdrop-blur-md">
                    CERTIFICATE / {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                {/* Card information */}
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <span className="text-[9px] font-bold tracking-[0.25em] text-blue-400">
                    VERIFIED ACHIEVEMENT
                  </span>

                  <h2 className="mt-3 text-lg font-bold leading-snug tracking-wide text-slate-100 transition-colors group-hover:text-cyan-200">
                    {title}
                  </h2>

                  {issuer && (
                    <p className="mt-3 text-sm leading-6 text-slate-400">
                      {issuer}
                    </p>
                  )}

                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-white/[0.07] pt-5 mt-6">
                    <div>
                      <span className="block text-[8px] font-semibold tracking-[0.2em] text-slate-600">
                        DATE ISSUED
                      </span>

                      <span className="mt-2 block text-xs text-slate-400">
                        {issueDate || "Date unavailable"}
                      </span>
                    </div>

                    {url && (
                      <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View credential: ${title}`}
                        className="inline-flex shrink-0 items-center gap-2 border border-blue-300/20 px-3 py-2.5 text-[9px] font-bold tracking-[0.15em] text-blue-200 transition-all duration-300 hover:border-cyan-300/60 hover:bg-cyan-300/10 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                      >
                        VIEW
                        <span className="text-sm">↗</span>
                      </a>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <style>{`
        @keyframes certificateReveal {
          from {
            opacity: 0;
            transform: translateY(18px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          article {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </ScreenFrame>
  );
}
