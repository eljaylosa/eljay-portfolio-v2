export default function ExperienceBackground() {
  return (
    <div
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden bg-[#050B18]"
      aria-hidden="true"
    >
      {/* Main gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(20,65,135,0.20),transparent_65%)]" />

      {/* Blue atmospheric lighting */}
      <div className="absolute -left-[25%] -top-[30%] h-[70vh] w-[70vh] rounded-full bg-blue-600/[0.09] blur-[150px]" />

      <div className="absolute -bottom-[35%] -right-[20%] h-[75vh] w-[75vh] rounded-full bg-cyan-500/[0.07] blur-[160px]" />

      {/* Grid */}
      <div
        className="absolute inset-0 opacity-[0.055]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(100,160,255,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(100,160,255,0.4) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "linear-gradient(to bottom, black, transparent 95%)",
        }}
      />

      {/* Decorative orbital rings */}
      <div className="absolute -right-[25%] top-[10%] aspect-square w-[70vw] rounded-full border border-blue-400/[0.07]" />

      <div className="absolute -right-[20%] top-[15%] aspect-square w-[60vw] rounded-full border border-cyan-300/[0.05]" />

      {/* Noise */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.5'/%3E%3C/svg%3E\")",
        }}
      />

      {/* Vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_35%,rgba(2,6,18,0.65)_100%)]" />
    </div>
  );
}
