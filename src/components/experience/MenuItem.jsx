const ITEM_LAYOUT = [
  "lg:translate-x-0 lg:scale-[0.76] lg:rotate-y-[-23deg] lg:rotate-x-[11deg]",
  "lg:translate-x-5 lg:scale-[0.84] lg:rotate-y-[-17deg] lg:rotate-x-[8deg]",
  "lg:translate-x-10 lg:scale-[0.93] lg:rotate-y-[-10deg] lg:rotate-x-[4deg]",
  "lg:translate-x-14 lg:scale-100 lg:rotate-y-[-4deg]",
  "lg:translate-x-10 lg:scale-[0.93] lg:rotate-y-[7deg] lg:rotate-x-[-4deg]",
  "lg:translate-x-5 lg:scale-[0.84] lg:rotate-y-[15deg] lg:rotate-x-[-8deg]",
  "lg:translate-x-0 lg:scale-[0.76] lg:rotate-y-[22deg] lg:rotate-x-[-11deg]",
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
      className="
        group relative z-0 flex min-h-[48px] h-[48px] w-full
        shrink-0 touch-manipulation items-center
        overflow-visible text-left
        focus-visible:outline-none
        focus-visible:ring-2 focus-visible:ring-cyan-300
        focus-visible:ring-offset-2
        focus-visible:ring-offset-[#030817]
        sm:h-[52px] sm:min-h-[52px]
        lg:h-[56px] lg:min-h-[56px]
        lg:hover:z-20
      "
    >
      {/* 3D VISUAL WRAPPER */}
      <span
        className={`
          pointer-events-none relative isolate flex
          h-full w-full items-center overflow-visible
          [transform-style:preserve-3d]
          lg:skew-x-[-12deg]
          transition-all duration-500 ease-out
          ${ITEM_LAYOUT[index] || ""}
          ${
            active
              ? "z-10 lg:scale-[1.04] lg:translate-z-[35px]"
              : "lg:group-hover:scale-[1.03]"
          }
        `}
      >
        {/* SELECTED BACKGROUND */}
        <span
          aria-hidden="true"
          className={`
            absolute inset-y-0 left-0 right-0 -z-10
            origin-left transition-all duration-500
            lg:-left-3 lg:-skew-x-[16deg]
            ${
              active
                ? "scale-x-100 bg-gradient-to-r from-blue-600/85 via-blue-500/50 to-cyan-400/15 opacity-100"
                : "scale-x-0 bg-blue-500/20 opacity-0 lg:group-hover:scale-x-100 lg:group-hover:opacity-100"
            }
          `}
        />

        {/* ACTIVE EDGE */}
        <span
          aria-hidden="true"
          className={`
            absolute bottom-1 left-0 top-1 w-[2px]
            bg-cyan-300 shadow-[0_0_18px_rgba(80,200,255,0.9)]
            transition-all duration-500
            lg:bottom-0 lg:top-0 lg:w-[3px]
            ${
              active
                ? "translate-x-0 opacity-100"
                : "-translate-x-3 opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100"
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
                : "translate-x-2 text-blue-200/30 opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100"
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
                : "scale-100 text-blue-100/65 lg:group-hover:scale-[1.06] lg:group-hover:text-white"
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
                : "translate-x-3 opacity-0 lg:group-hover:translate-x-0 lg:group-hover:opacity-100"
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
            ${active ? "w-[75%]" : "w-0 lg:group-hover:w-[55%]"}
          `}
        />
      </span>
    </button>
  );
}
