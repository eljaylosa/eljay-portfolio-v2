import { useExperience } from "../../contexts/ExperienceContext";

export default function AudioControls({ onClose }) {
  const { audioSettings, updateAudioSettings } = useExperience();

  const musicPercent = Math.round(audioSettings.musicVolume * 100);
  const sfxPercent = Math.round(audioSettings.sfxVolume * 100);

  const handleVolumeChange = (key, value) => {
    updateAudioSettings({
      [key]: Number(value) / 100,
    });
  };

  const toggleMute = () => {
    updateAudioSettings({
      muted: !audioSettings.muted,
    });
  };

  return (
    <div
      className="
    absolute right-0 top-full z-[9999] mt-3
    w-[min(290px,calc(100vw-2rem))]
    border border-cyan-300/25
    bg-[#061329]/[98%]
    p-4 text-[#EDF6FF]
    shadow-[0_15px_50px_rgba(0,100,255,0.3)]
    backdrop-blur-xl
  "
    >
      {/* HEADER */}
      <div className="mb-4 flex items-center justify-between border-b border-blue-200/15 pb-3">
        <div>
          <p className="font-mono text-[10px] font-bold tracking-[0.2em] text-cyan-200">
            AUDIO MIXER
          </p>
          <p className="mt-1 text-[9px] tracking-wider text-blue-100/40">
            PERSONAL SOUND SETTINGS
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close audio settings"
          className="grid size-7 place-items-center border border-blue-200/20 text-blue-100/60 transition hover:border-cyan-300/50 hover:text-cyan-200"
        >
          ×
        </button>
      </div>

      {/* MUSIC VOLUME */}
      <div className="mb-5">
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor="music-volume"
            className="font-mono text-[9px] font-bold tracking-[0.15em] text-blue-100/80"
          >
            MUSIC VOLUME
          </label>

          <span className="font-mono text-[10px] tabular-nums text-cyan-200">
            {musicPercent}%
          </span>
        </div>

        <input
          id="music-volume"
          type="range"
          min="0"
          max="100"
          value={musicPercent}
          onChange={(event) =>
            handleVolumeChange("musicVolume", event.target.value)
          }
          className="h-1.5 w-full cursor-pointer appearance-none bg-blue-200/20 accent-cyan-300"
        />
      </div>

      {/* SFX VOLUME */}
      <div className="mb-5">
        <div className="mb-3 flex items-center justify-between">
          <label
            htmlFor="sfx-volume"
            className="font-mono text-[9px] font-bold tracking-[0.15em] text-blue-100/80"
          >
            SOUND EFFECTS
          </label>

          <span className="font-mono text-[10px] tabular-nums text-cyan-200">
            {sfxPercent}%
          </span>
        </div>

        <input
          id="sfx-volume"
          type="range"
          min="0"
          max="100"
          value={sfxPercent}
          onChange={(event) =>
            handleVolumeChange("sfxVolume", event.target.value)
          }
          className="h-1.5 w-full cursor-pointer appearance-none bg-blue-200/20 accent-cyan-300"
        />
      </div>

      {/* MUTE */}
      <button
        type="button"
        onClick={toggleMute}
        className={`
          flex w-full items-center justify-between border px-3 py-2.5
          font-mono text-[9px] tracking-[0.12em] transition
          ${
            audioSettings.muted
              ? "border-red-300/30 bg-red-400/10 text-red-200"
              : "border-cyan-300/25 bg-cyan-300/5 text-cyan-100 hover:bg-cyan-300/10"
          }
        `}
      >
        <span>{audioSettings.muted ? "AUDIO MUTED" : "AUDIO ACTIVE"}</span>

        <span>{audioSettings.muted ? "UNMUTE +" : "MUTE −"}</span>
      </button>

      <p className="mt-3 text-center font-mono text-[8px] tracking-wider text-blue-100/30">
        SETTINGS SAVED AUTOMATICALLY
      </p>
    </div>
  );
}
