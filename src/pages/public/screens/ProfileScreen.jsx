import ScreenFrame from "../../../components/experience/ScreenFrame";
import { getValue } from "../../../hooks/usePortfolioData";

export default function ProfileScreen({ profile, loading }) {
  const availability = getValue(profile, ["availability"]);

  const formattedAvailability = availability
    ? availability.replaceAll("_", " ")
    : null;

  return (
    <ScreenFrame
      number="01"
      eyebrow="THE PERSON BEHIND THE WORK"
      title="PROFILE"
      description="A closer look at the creator behind ELJAY STUDIO."
      backgroundVideo="/videos/sections/profile.mp4"
    >
      {loading ? (
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
          <div className="aspect-[4/5] animate-pulse border border-blue-300/10 bg-blue-400/[0.05]" />

          <div className="flex flex-col justify-center space-y-5">
            <div className="h-3 w-28 animate-pulse bg-blue-300/10" />
            <div className="h-12 w-3/4 animate-pulse bg-blue-300/10" />
            <div className="h-4 w-1/2 animate-pulse bg-blue-300/10" />
            <div className="h-24 w-full animate-pulse bg-blue-300/[0.06]" />
          </div>
        </div>
      ) : (
        <div className="grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          {/* Profile portrait */}
          <div className="relative mx-auto w-full max-w-md">
            <div className="absolute -left-4 -top-4 h-20 w-20 border-l border-t border-cyan-300/50" />

            <div className="absolute -bottom-4 -right-4 h-20 w-20 border-b border-r border-blue-400/50" />

            <div className="relative aspect-[4/5] overflow-hidden border border-blue-300/20 bg-[#0A1427]">
              {profile?.profile_image ? (
                <img
                  src={profile.profile_image}
                  alt={profile.full_name || "Profile portrait"}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(37,99,235,0.18),transparent_70%)]">
                  <span className="text-7xl font-black tracking-tighter text-blue-300/30">
                    ES
                  </span>
                  <span className="mt-4 text-[9px] tracking-[0.35em] text-slate-600">
                    PROFILE IMAGE
                  </span>
                </div>
              )}

              <div className="absolute inset-0 bg-gradient-to-t from-[#050B18]/70 via-transparent to-transparent" />

              <div className="absolute bottom-5 left-5">
                <span className="text-[9px] font-bold tracking-[0.3em] text-cyan-300">
                  IDENTITY / 001
                </span>
              </div>

              <div className="absolute right-5 top-5 flex items-center gap-2 border border-white/10 bg-[#050B18]/70 px-3 py-2 backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-300 shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
                <span className="text-[8px] tracking-[0.2em] text-slate-200">
                  PROFILE RECORD
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-between text-[9px] tracking-[0.2em] text-slate-600">
              <span>ELJAY STUDIO</span>
              <span>SUBJECT NO. 001</span>
            </div>
          </div>

          {/* Profile information */}
          <div className="flex flex-col">
            <div className="mb-6 flex items-center gap-3">
              <div className="h-px w-8 bg-cyan-400" />

              <p className="text-[10px] font-bold tracking-[0.3em] text-cyan-300">
                IDENTITY / 001
              </p>
            </div>

            <h2 className="text-4xl font-black leading-[0.95] tracking-[-0.06em] text-white sm:text-5xl lg:text-6xl">
              {profile?.full_name || "Eljay Losa"}
              <span className="text-blue-400">.</span>
            </h2>

            {profile?.headline && (
              <p className="mt-5 text-sm font-medium leading-7 tracking-wide text-blue-300 sm:text-base">
                {profile.headline}
              </p>
            )}

            <div className="my-8 h-px w-full bg-gradient-to-r from-blue-400/50 via-blue-400/10 to-transparent" />

            <div>
              <span className="text-[9px] font-bold tracking-[0.25em] text-slate-500">
                ABOUT THE CREATOR
              </span>

              <p className="mt-4 whitespace-pre-line text-sm leading-8 text-slate-400 sm:text-base">
                {profile?.bio ||
                  "A creative individual passionate about technology, design, and building meaningful digital experiences."}
              </p>
            </div>

            {/* Metadata */}
            <div className="mt-9 grid gap-4 sm:grid-cols-2">
              {profile?.location && (
                <div className="border-l-2 border-blue-400/50 pl-4">
                  <span className="text-[9px] font-bold tracking-[0.2em] text-slate-600">
                    LOCATION
                  </span>

                  <p className="mt-2 text-sm text-slate-300">
                    ⌖ {profile.location}
                  </p>
                </div>
              )}

              {formattedAvailability && (
                <div className="border-l-2 border-cyan-400/50 pl-4">
                  <span className="text-[9px] font-bold tracking-[0.2em] text-slate-600">
                    AVAILABILITY
                  </span>

                  <p className="mt-2 text-sm capitalize text-cyan-200">
                    {formattedAvailability}
                  </p>
                </div>
              )}
            </div>

            {/* Resume */}
            {profile?.resume_url && (
              <div className="mt-10">
                <a
                  href={profile.resume_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-8 border border-blue-300/30 bg-blue-400/[0.06] px-6 py-4 text-[10px] font-bold tracking-[0.2em] text-blue-100 transition-all duration-300 hover:border-cyan-300/70 hover:bg-cyan-300/10 hover:text-cyan-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
                >
                  VIEW RESUME
                  <span className="text-base transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    ↗
                  </span>
                </a>
              </div>
            )}
          </div>
        </div>
      )}
    </ScreenFrame>
  );
}
