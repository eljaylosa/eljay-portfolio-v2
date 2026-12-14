const ITEM_LAYOUT = [
  "ml-0 w-full lg:ml-0 lg:w-[94%]",
  "ml-0 w-[96%] lg:ml-[8%] lg:w-[82%]",
  "ml-0 w-full lg:ml-[2%] lg:w-[91%]",
  "ml-0 w-[96%] lg:ml-[12%] lg:w-[82%]",
  "ml-0 w-full lg:ml-[5%] lg:w-[90%]",
  "ml-0 w-[96%] lg:ml-[10%] lg:w-[84%]",
  "ml-0 w-full lg:ml-[1%] lg:w-[94%]",
];

export default function MenuItem({ screen, index, active, onClick, onHover }) {
  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => {
        if (!active) onHover?.();
      }}
      aria-current={active ? "page" : undefined}
      aria-label={`${screen.number} ${screen.label}`}
      className={`
        group relative isolate flex h-[48px] shrink-0
        items-center overflow-visible text-left
        transition-all duration-300 ease-out
        focus-visible:outline-none focus-visible:ring-2
        focus-visible:ring-cyan-300
        sm:h-[52px] lg:h-[52px]
        ${ITEM_LAYOUT[index] || "w-full lg:w-[90%]"}
        ${
          active
            ? "translate-x-1 lg:translate-x-2"
            : "hover:translate-x-1 lg:hover:translate-x-2"
        }
      `}
    >
      {/* SELECTED BACKGROUND */}
      <span
        aria-hidden="true"
        className={`
          absolute inset-y-0 left-0 right-0 -z-10
          origin-left transition-all duration-300
          lg:-left-3 lg:-skew-x-[16deg]
          ${
            active
              ? "scale-x-100 bg-gradient-to-r from-blue-600/75 via-blue-500/40 to-cyan-400/10 opacity-100"
              : "scale-x-0 bg-blue-500/20 opacity-0 group-hover:scale-x-100 group-hover:opacity-100"
          }
        `}
      />

      {/* ACTIVE EDGE */}
      <span
        aria-hidden="true"
        className={`
          absolute bottom-1 left-0 top-1 w-[2px]
          bg-cyan-300 shadow-[0_0_18px_rgba(80,200,255,0.9)]
          transition-all duration-300
          lg:bottom-0 lg:top-0 lg:w-[3px]
          ${
            active
              ? "translate-x-0 opacity-100"
              : "-translate-x-3 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
          }
        `}
      />

      {/* NUMBER */}
      <span
        className={`
          absolute left-2 top-1/2 -translate-y-1/2
          font-mono text-[8px] tracking-widest
          transition-all duration-300
          lg:-left-7 lg:left-auto lg:text-[8px]
          ${
            active
              ? "translate-x-0 text-cyan-200 opacity-100"
              : "translate-x-2 text-blue-200/30 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
          }
        `}
      >
        {screen.number}
      </span>

      {/* LABEL */}
      <span
        className={`
          relative block min-w-0 origin-left whitespace-nowrap
          pl-8 pr-10 font-black italic uppercase
          leading-none tracking-[-0.055em]
          transition-all duration-300
          sm:pl-9
          lg:pl-4 lg:pr-12
          ${
            active
              ? "scale-[1.04] text-white drop-shadow-[0_0_12px_rgba(80,180,255,0.5)] lg:scale-[1.12]"
              : "scale-100 text-blue-100/65 group-hover:scale-[1.02] group-hover:text-white lg:group-hover:scale-[1.06]"
          }
          text-[clamp(1.05rem,5vw,1.4rem)]
          lg:text-[clamp(1.05rem,2.1vw,1.65rem)]
        `}
      >
        {screen.label}
      </span>

      {/* ACTIVE MARKER */}
      <span
        aria-hidden="true"
        className={`
          absolute right-3 top-1/2 -translate-y-1/2
          flex items-center gap-1
          transition-all duration-300
          lg:right-4 lg:gap-2
          ${
            active
              ? "translate-x-0 opacity-100"
              : "translate-x-3 opacity-0 group-hover:translate-x-0 group-hover:opacity-100"
          }
        `}
      >
        <span className="hidden font-mono text-[7px] tracking-[0.2em] text-cyan-100/80 lg:block">
          ENTER
        </span>

        <span className="text-lg font-light text-cyan-200">›</span>
      </span>

      {/* BOTTOM ACCENT */}
      <span
        aria-hidden="true"
        className={`
          absolute bottom-0 left-8 h-px
          bg-gradient-to-r from-cyan-300/80 to-transparent
          transition-all duration-300
          lg:left-4
          ${active ? "w-[75%]" : "w-0 group-hover:w-[55%]"}
        `}
      />
    </button>
  );
}
