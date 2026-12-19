import { createPortal } from "react-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "../../services/supabase";

import {
  getMusicSnapshot,
  playTrack,
  seekMusic,
  setPlaylistTracks,
  subscribeMusic,
  toggleMusicPlayback,
} from "../../services/experienceAudio";

const ANIMATION_DURATION = 300;

function getStorageUrl(path) {
  if (!path) return "";

  if (/^https?:\/\//i.test(path) || path.startsWith("/")) {
    return path;
  }

  return supabase.storage.from("portfolio-music").getPublicUrl(path).data
    .publicUrl;
}

function formatTime(time) {
  if (!Number.isFinite(time)) return "0:00";

  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

export default function MusicPlayer() {
  const [tracks, setTracks] = useState([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isNoticeOpen, setIsNoticeOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [musicState, setMusicState] = useState(getMusicSnapshot);

  const [dragPosition, setDragPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [showMiniVinyl, setShowMiniVinyl] = useState(false);

  const dragRef = useRef({
    active: false,
    pointerId: null,
    pointerX: 0,
    pointerY: 0,
    startX: 0,
    startY: 0,
    initialRect: null,
  });

  const animationTimer = useRef(null);

  const currentTrack = musicState.currentTrack || null;

  const currentIndex = tracks.findIndex(
    (track) => track.id === currentTrack?.id
  );

  const isPlaying = musicState.isPlaying;
  const currentTime = musicState.currentTime || 0;
  const duration = musicState.duration || 0;

  const progress =
    duration > 0 ? Math.min((currentTime / duration) * 100, 100) : 0;

  // LOAD ACTIVE TRACKS
  useEffect(() => {
    let mounted = true;

    async function loadTracks() {
      try {
        const { data, error } = await supabase
          .from("music_tracks")
          .select("*")
          .eq("is_active", true)
          .order("display_order", { ascending: true });

        if (error) throw error;
        if (!mounted) return;

        const formattedTracks = (data || [])
          .map((track) => ({
            ...track,
            audio_path: getStorageUrl(track.audio_path),
            cover_url: getStorageUrl(track.cover_path),
          }))
          .sort((a, b) => {
            if (a.is_default !== b.is_default) {
              return a.is_default ? -1 : 1;
            }

            return (a.display_order ?? 999) - (b.display_order ?? 999);
          });

        setTracks(formattedTracks);
        setPlaylistTracks(formattedTracks);
      } catch (error) {
        console.error("[Music Player] Playlist loading failed:", error);

        if (mounted) {
          setTracks([]);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    loadTracks();

    return () => {
      mounted = false;
    };
  }, []);

  // SUBSCRIBE TO CENTRAL MUSIC SERVICE
  useEffect(() => {
    const syncMusicState = (state) => {
      setMusicState(state || getMusicSnapshot());
    };

    syncMusicState(getMusicSnapshot());

    return subscribeMusic(syncMusicState);
  }, []);

  // CLEANUP ANIMATION TIMER
  useEffect(() => {
    return () => {
      if (animationTimer.current) {
        clearTimeout(animationTimer.current);
      }
    };
  }, []);

  // PLAYBACK FUNCTIONS
  const selectTrack = useCallback((track) => {
    if (!track) return;

    playTrack(track);
    setIsOpen(false);
  }, []);

  const nextTrack = useCallback(() => {
    if (tracks.length <= 1) return;

    const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % tracks.length;

    playTrack(tracks[nextIndex]);
  }, [tracks, currentIndex]);

  const previousTrack = useCallback(() => {
    if (tracks.length <= 1) return;

    const previousIndex =
      currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;

    playTrack(tracks[previousIndex]);
  }, [tracks, currentIndex]);

  // AUTOMATICALLY PLAY NEXT TRACK
  useEffect(() => {
    if (!musicState.ended || tracks.length <= 1) return;

    nextTrack();
  }, [musicState.ended, nextTrack, tracks.length]);

  const handleSeek = (event) => {
    seekMusic(Number(event.target.value));
  };

  // DRAG START
  const handleDragStart = (event) => {
    if (isHidden) return;
    if (event.target.closest("button")) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    const player = event.currentTarget.closest(".music-player-position");
    if (!player) return;

    const rect = player.getBoundingClientRect();

    dragRef.current = {
      active: true,
      pointerId: event.pointerId,
      pointerX: event.clientX,
      pointerY: event.clientY,
      startX: dragPosition.x,
      startY: dragPosition.y,
      initialRect: {
        left: rect.left,
        right: rect.right,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      },
    };

    setIsDragging(true);

    try {
      event.currentTarget.setPointerCapture?.(event.pointerId);
    } catch {
      // Pointer capture may be unavailable in some browsers.
    }
  };

  // DRAG MOVE - KEEP PLAYER INSIDE VIEWPORT
  const handleDragMove = (event) => {
    const drag = dragRef.current;

    if (
      !drag.active ||
      drag.pointerId !== event.pointerId ||
      isHidden ||
      !drag.initialRect
    ) {
      return;
    }

    const deltaX = event.clientX - drag.pointerX;
    const deltaY = event.clientY - drag.pointerY;

    const rect = drag.initialRect;
    const padding = 12;

    const minDeltaX = padding - rect.left;
    const maxDeltaX = window.innerWidth - padding - rect.right;

    const minDeltaY = padding - rect.top;
    const maxDeltaY = window.innerHeight - padding - rect.bottom;

    const clampedDeltaX =
      minDeltaX > maxDeltaX
        ? (minDeltaX + maxDeltaX) / 2
        : Math.min(Math.max(deltaX, minDeltaX), maxDeltaX);

    const clampedDeltaY =
      minDeltaY > maxDeltaY
        ? (minDeltaY + maxDeltaY) / 2
        : Math.min(Math.max(deltaY, minDeltaY), maxDeltaY);

    setDragPosition({
      x: drag.startX + clampedDeltaX,
      y: drag.startY + clampedDeltaY,
    });
  };

  // DRAG END
  const handleDragEnd = (event) => {
    if (
      dragRef.current.pointerId !== null &&
      event?.pointerId !== undefined &&
      dragRef.current.pointerId !== event.pointerId
    ) {
      return;
    }

    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    dragRef.current.initialRect = null;

    setIsDragging(false);
  };

  // MINIMIZE PLAYER
  const hidePlayer = () => {
    if (isHidden) return;

    if (animationTimer.current) {
      clearTimeout(animationTimer.current);
    }

    dragRef.current.active = false;
    dragRef.current.pointerId = null;
    dragRef.current.initialRect = null;

    setIsDragging(false);
    setIsOpen(false);
    setIsNoticeOpen(false);
    setShowMiniVinyl(false);
    setIsHidden(true);

    animationTimer.current = setTimeout(() => {
      setShowMiniVinyl(true);
    }, ANIMATION_DURATION);
  };

  // RESTORE PLAYER
  const showPlayer = () => {
    if (!isHidden) return;

    if (animationTimer.current) {
      clearTimeout(animationTimer.current);
    }

    setShowMiniVinyl(false);
    setIsHidden(false);
  };

  // PORTAL: RENDER OUTSIDE MAIN MENU TO AVOID OVERFLOW CLIPPING
  return createPortal(
    <>
      {/* MINIMIZED VINYL - PERMANENT VIEWPORT POSITION */}
      <div
        className={`fixed bottom-3 right-3 z-[9999] sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 ${
          showMiniVinyl && isHidden
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible"
        }`}
      >
        <button
          type="button"
          onClick={showPlayer}
          aria-label="Restore music player"
          title="Restore music player"
          tabIndex={showMiniVinyl && isHidden ? 0 : -1}
          className={`grid size-[76px] sm:size-[96px] lg:size-[112px] place-items-center rounded-full border border-cyan-200/40 bg-[#061329]/90 shadow-[0_0_35px_rgba(0,180,255,0.3)] backdrop-blur-2xl transition-[opacity,transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-105 hover:border-cyan-200/70 hover:shadow-[0_0_45px_rgba(0,190,255,0.4)] ${
            showMiniVinyl && isHidden
              ? "scale-100 opacity-100"
              : "scale-90 opacity-0"
          }`}
        >
          {/* VINYL DISC */}
          <div
            className={`relative grid size-[66px] sm:size-[86px] lg:size-[98px] place-items-center rounded-full border border-white/10 bg-[repeating-radial-gradient(circle,#101827_0px,#101827_2px,#263449_3px,#101827_5px)] shadow-inner ${
              isPlaying ? "animate-spin" : ""
            }`}
            style={{ animationDuration: "4s" }}
          >
            <div className="relative size-[50px] sm:size-[66px] lg:size-[76px] overflow-hidden rounded-full border-2 border-[#0b172b] bg-[#10243a] shadow-[0_0_18px_rgba(34,211,238,0.25)]">
              {currentTrack?.cover_url ? (
                <img
                  src={currentTrack.cover_url}
                  alt={currentTrack.title || "Track cover"}
                  className="size-full rounded-full object-cover"
                />
              ) : (
                <div className="grid size-full place-items-center text-2xl text-cyan-200">
                  ♫
                </div>
              )}

              <div className="absolute left-1/2 top-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-[#07152c] shadow-sm" />
            </div>
          </div>

          {isPlaying && (
            <span className="absolute right-1 top-1 size-3 rounded-full border-2 border-[#061329] bg-cyan-300 shadow-[0_0_10px_#67e8f9]" />
          )}

          <span className="absolute -bottom-1 -right-1 grid size-7 place-items-center rounded-full border border-cyan-200/40 bg-[#07152C] text-xs text-cyan-100 shadow-lg">
            +
          </span>
        </button>
      </div>

      {/* EXPANDED PLAYER WINDOW */}
      <div
        aria-hidden={isHidden}
        className={`music-player-position fixed bottom-3 right-3 z-[9998] origin-bottom-right sm:bottom-6 sm:right-6 lg:bottom-8 lg:right-8 ${
          isHidden ? "pointer-events-none" : "pointer-events-auto"
        }`}
        style={{
          transform: `translate3d(${dragPosition.x}px, ${dragPosition.y}px, 0)`,
          transition: isDragging
            ? "none"
            : "transform 300ms cubic-bezier(0.2, 0.8, 0.2, 1)",
        }}
      >
        <div
          className={`relative w-[min(360px,calc(100vw-1.5rem))] sm:w-[min(400px,calc(100vw-3rem))] lg:w-[min(440px,calc(100vw-4rem))] origin-bottom-right overflow-visible transition-[opacity,transform] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
            isHidden
              ? "pointer-events-none scale-95 opacity-0"
              : "scale-100 opacity-100"
          }`}
          style={{
            transformOrigin: "bottom right",
            willChange: "transform, opacity",
          }}
        >
          {/* PLAYLIST PANEL */}
          <div
            className={`absolute bottom-full right-0 mb-3 sm:mb-4 w-full origin-bottom overflow-hidden rounded-2xl border border-cyan-300/30 bg-[#061329]/85 text-[#EDF6FF] shadow-[0_0_50px_rgba(0,130,255,0.25)] backdrop-blur-2xl transition-[opacity,transform,visibility] duration-300 ${
              isOpen && !isHidden
                ? "visible translate-y-0 scale-100 opacity-100"
                : "pointer-events-none invisible translate-y-3 scale-[0.97] opacity-0"
            }`}
            style={{
              WebkitBackdropFilter: "blur(24px) saturate(160%)",
              backdropFilter: "blur(24px) saturate(160%)",
              backgroundColor: "rgba(6, 19, 41, 0.85)",
            }}
            aria-hidden={!isOpen || isHidden}
          >
            {/* PLAYLIST HEADER */}
            <div className="flex items-center justify-between border-b border-white/[0.07] px-4 py-3 sm:px-5 sm:py-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#67e8f9]" />
                  <p className="font-mono text-[10px] font-bold tracking-[0.22em] text-cyan-200">
                    MUSIC LIBRARY
                  </p>
                </div>

                <p className="mt-1.5 font-mono text-[9px] tracking-wider text-white/45">
                  {tracks.length} AVAILABLE TRACK
                  {tracks.length !== 1 ? "S" : ""}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close playlist"
                className="grid size-8 place-items-center rounded-full border border-white/10 text-lg text-white/60 transition hover:border-cyan-300/40 hover:bg-cyan-300/10 hover:text-cyan-200"
              >
                ×
              </button>
            </div>

            {/* TRACK LIST */}
            <div className="max-h-[min(45svh,320px)] space-y-1 overflow-y-auto p-2 sm:p-3">
              {loading && (
                <div className="py-10 text-center">
                  <div className="mx-auto mb-3 size-5 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />
                  <p className="font-mono text-[9px] tracking-widest text-white/50">
                    LOADING LIBRARY...
                  </p>
                </div>
              )}

              {!loading && tracks.length === 0 && (
                <div className="px-4 py-10 text-center">
                  <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full border border-cyan-200/20 bg-cyan-300/[0.08] text-xl text-cyan-200/60">
                    ♫
                  </div>

                  <p className="font-mono text-[10px] font-bold tracking-widest text-white/80">
                    NO TRACKS AVAILABLE
                  </p>

                  <p className="mt-2 font-mono text-[8px] leading-relaxed tracking-wider text-white/45">
                    UPLOAD MUSIC THROUGH YOUR ADMIN LIBRARY
                  </p>
                </div>
              )}

              {tracks.map((track) => {
                const isCurrent = currentTrack?.id === track.id;

                return (
                  <button
                    type="button"
                    key={track.id}
                    onClick={() => selectTrack(track)}
                    className={`group flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${
                      isCurrent
                        ? "border-cyan-300/30 bg-cyan-300/[0.12]"
                        : "border-transparent hover:border-white/[0.10] hover:bg-white/[0.06]"
                    }`}
                  >
                    <div
                      className={`relative size-12 shrink-0 overflow-hidden rounded-full border ${
                        isCurrent
                          ? "border-cyan-200/60 shadow-[0_0_14px_rgba(34,211,238,0.18)]"
                          : "border-white/15"
                      }`}
                    >
                      {track.cover_url ? (
                        <img
                          src={track.cover_url}
                          alt={`${track.title} cover`}
                          className="size-full rounded-full object-cover"
                        />
                      ) : (
                        <div className="grid size-full place-items-center rounded-full bg-[radial-gradient(circle,#164e63_0%,#0b172b_70%)] text-sm text-cyan-200">
                          ♫
                        </div>
                      )}

                      {isCurrent && isPlaying && (
                        <div className="absolute inset-0 grid place-items-center rounded-full bg-black/35">
                          <span className="text-xs text-white">♫</span>
                        </div>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <p className="truncate font-mono text-[11px] font-bold text-white">
                          {track.title}
                        </p>

                        {track.is_default && (
                          <span className="shrink-0 rounded border border-cyan-200/25 bg-cyan-300/15 px-1.5 py-0.5 font-mono text-[7px] tracking-wider text-cyan-200">
                            DEFAULT
                          </span>
                        )}
                      </div>

                      <p className="mt-1 truncate font-mono text-[9px] text-white/50">
                        {track.artist || "Unknown Artist"}
                      </p>
                    </div>

                    <span className="shrink-0 text-xs text-cyan-200">
                      {isCurrent && isPlaying ? "♫" : isCurrent ? "Ⅱ" : ""}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* PLAYLIST FOOTER */}
            <div className="flex items-center justify-between border-t border-white/[0.07] px-5 py-3">
              <span className="font-mono text-[8px] tracking-[0.18em] text-white/40">
                ELJAY STUDIO
              </span>

              <span className="font-mono text-[8px] tracking-widest text-cyan-200/65">
                AUDIO SYSTEM
              </span>
            </div>
          </div>

          {/* COPYRIGHT NOTICE */}
          <div
            className={`absolute bottom-full right-0 mb-3 sm:mb-4 w-full origin-bottom-right overflow-hidden rounded-xl border border-cyan-300/30 bg-[#061329]/85 shadow-[0_0_35px_rgba(0,130,255,0.2)] backdrop-blur-2xl transition-[opacity,transform,visibility] duration-300 ${
              isNoticeOpen && !isHidden
                ? "visible translate-y-0 scale-100 opacity-100"
                : "pointer-events-none invisible translate-y-3 scale-[0.97] opacity-0"
            }`}
            style={{
              WebkitBackdropFilter: "blur(24px) saturate(160%)",
              backdropFilter: "blur(24px) saturate(160%)",
              backgroundColor: "rgba(6, 19, 41, 0.85)",
            }}
            aria-hidden={!isNoticeOpen || isHidden}
          >
            <div className="flex items-start gap-3 p-4">
              <div className="grid size-9 shrink-0 place-items-center rounded-lg border border-cyan-200/25 bg-cyan-300/15 text-lg text-cyan-200">
                ©
              </div>

              <div className="min-w-0 flex-1">
                <p className="font-mono text-[10px] font-bold tracking-[0.16em] text-cyan-200">
                  COPYRIGHT NOTICE
                </p>

                <p className="mt-2 font-mono text-[9px] leading-relaxed text-white/70">
                  All music and audio recordings belong to their respective
                  copyright owners. No ownership or authorship is claimed by
                  ELJAY STUDIO. Music is presented for portfolio and
                  demonstration purposes only.
                </p>

                <p className="mt-2 font-mono text-[8px] leading-relaxed text-white/50">
                  If you are a copyright owner and have concerns regarding any
                  audio featured here, please contact the portfolio owner for
                  review and possible removal.
                </p>

                <p className="mt-3 font-mono text-[8px] tracking-wider text-cyan-200/60">
                  © ELJAY STUDIO
                </p>
              </div>
            </div>
          </div>

          {/* MAIN GLASS PLAYER CARD */}
          <div
            className="relative isolate w-full overflow-hidden rounded-2xl border border-cyan-200/35 bg-[#061329]/80 p-3 text-[#EDF6FF] shadow-[0_0_45px_rgba(0,130,255,0.24)] backdrop-blur-2xl sm:p-4 lg:p-5"
            style={{
              WebkitBackdropFilter: "blur(24px) saturate(160%)",
              backdropFilter: "blur(24px) saturate(160%)",
              backgroundColor: "rgba(6, 19, 41, 0.80)",
            }}
          >
            {/* GLASS REFLECTION */}
            <div className="pointer-events-none absolute inset-0 rounded-2xl bg-gradient-to-br from-white/[0.13] via-white/[0.04] to-transparent" />

            {/* AMBIENT GLOW */}
            <div className="pointer-events-none absolute -right-20 -top-20 size-52 rounded-full bg-cyan-400/[0.12] blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-20 size-48 rounded-full bg-blue-500/[0.11] blur-3xl" />

            {/* DRAGGABLE HEADER */}
            <div
              onPointerDown={handleDragStart}
              onPointerMove={handleDragMove}
              onPointerUp={handleDragEnd}
              onPointerCancel={handleDragEnd}
              className="relative mb-3 flex cursor-grab touch-none items-center justify-between active:cursor-grabbing sm:mb-5"
              title="Drag to move music player"
            >
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1 opacity-50">
                  <span className="size-1 rounded-full bg-white" />
                  <span className="size-1 rounded-full bg-white" />
                  <span className="size-1 rounded-full bg-white" />
                </div>

                <span className="h-3 w-px bg-white/15" />

                <span className="size-1.5 rounded-full bg-cyan-300 shadow-[0_0_8px_#67e8f9]" />

                <span className="font-mono text-[9px] font-bold tracking-[0.22em] text-cyan-200">
                  NOW PLAYING
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* COPYRIGHT NOTICE */}
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => {
                    setIsNoticeOpen((value) => !value);
                    setIsOpen(false);
                  }}
                  aria-label="Copyright notice"
                  title="Copyright notice"
                  className={`grid size-8 place-items-center rounded-lg border text-xs transition ${
                    isNoticeOpen
                      ? "border-cyan-200/40 bg-cyan-300/15 text-cyan-200"
                      : "border-white/15 text-white/65 hover:border-cyan-300/40 hover:bg-cyan-300/10 hover:text-cyan-200"
                  }`}
                >
                  ⓘ
                </button>

                {/* PLAYLIST BUTTON */}
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={() => {
                    setIsOpen((value) => !value);
                    setIsNoticeOpen(false);
                  }}
                  aria-label="Toggle playlist"
                  title="Music library"
                  className={`grid size-8 place-items-center rounded-lg border text-xs transition ${
                    isOpen
                      ? "border-cyan-200/40 bg-cyan-300/15 text-cyan-200"
                      : "border-white/15 text-white/65 hover:border-cyan-300/40 hover:bg-cyan-300/10 hover:text-cyan-200"
                  }`}
                >
                  ☷
                </button>

                {/* MINIMIZE BUTTON */}
                <button
                  type="button"
                  onPointerDown={(event) => event.stopPropagation()}
                  onClick={hidePlayer}
                  aria-label="Minimize music player"
                  title="Minimize player"
                  className="grid size-8 place-items-center rounded-lg border border-white/15 text-lg text-white/65 transition hover:border-cyan-300/40 hover:bg-cyan-300/10 hover:text-cyan-200"
                >
                  −
                </button>
              </div>
            </div>

            {/* PLAYER CONTENT */}
            <div className="relative flex items-center gap-3 sm:gap-5 lg:gap-6">
              {/* LARGE VINYL */}
              <button
                type="button"
                onClick={() => {
                  setIsOpen((value) => !value);
                  setIsNoticeOpen(false);
                }}
                onPointerDown={(event) => event.stopPropagation()}
                aria-label="Open music library"
                aria-expanded={isOpen}
                className="group relative grid size-[76px] shrink-0 place-items-center rounded-full border border-cyan-200/30 bg-[#08172c]/85 shadow-[0_0_25px_rgba(0,170,255,0.15)] backdrop-blur-xl transition duration-300 hover:scale-105 hover:border-cyan-200/60 hover:shadow-[0_0_35px_rgba(0,190,255,0.25)] sm:size-[100px] lg:size-[136px]"
              >
                <div
                  className={`relative grid size-[66px] sm:size-[90px] lg:size-[122px] place-items-center rounded-full border border-white/10 bg-[repeating-radial-gradient(circle,#101827_0px,#101827_2px,#263449_3px,#101827_5px)] shadow-inner ${
                    isPlaying ? "animate-spin" : ""
                  }`}
                  style={{ animationDuration: "4s" }}
                >
                  <div className="relative size-[42px] sm:size-[58px] lg:size-[78px] overflow-hidden rounded-full border-2 border-[#0b172b] bg-[#10243a] shadow-[0_0_15px_rgba(34,211,238,0.25)]">
                    {currentTrack?.cover_url ? (
                      <img
                        src={currentTrack.cover_url}
                        alt={currentTrack.title || "Track cover"}
                        className="size-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="grid size-full place-items-center rounded-full text-xl text-cyan-200">
                        ♫
                      </div>
                    )}

                    <div className="absolute left-1/2 top-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/50 bg-[#07152c]" />
                  </div>
                </div>

                <span className="pointer-events-none absolute -bottom-1 -right-1 grid size-8 place-items-center rounded-full border border-cyan-200/40 bg-[#07152C] text-xs text-cyan-100 shadow-lg">
                  {isOpen ? "×" : "♫"}
                </span>
              </button>

              {/* TRACK DETAILS AND CONTROLS */}
              <div className="min-w-0 flex-1">
                <p className="mb-2 font-mono text-[8px] tracking-[0.2em] text-cyan-200/60">
                  ELJAY STUDIO / AUDIO
                </p>

                <h3 className="truncate text-sm font-bold tracking-wide text-white sm:text-base lg:text-lg">
                  {currentTrack?.title ||
                    (loading ? "Loading..." : "No track selected")}
                </h3>

                <p className="mt-1 truncate font-mono text-[10px] text-white/55">
                  {currentTrack?.artist ||
                    (tracks.length
                      ? "Unknown Artist"
                      : "Upload music in Admin")}
                </p>

                {/* PLAYBACK CONTROLS */}
                <div className="mt-3 flex items-center gap-3 sm:mt-5 sm:gap-4">
                  <button
                    type="button"
                    onClick={previousTrack}
                    disabled={tracks.length <= 1}
                    aria-label="Previous track"
                    className="text-sm text-white/60 transition hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-20"
                  >
                    |◀
                  </button>

                  <button
                    type="button"
                    onClick={toggleMusicPlayback}
                    disabled={tracks.length === 0}
                    aria-label={isPlaying ? "Pause music" : "Play music"}
                    className="grid size-9 place-items-center rounded-full border border-cyan-200/60 bg-cyan-300/15 text-sm text-cyan-100 shadow-[0_0_15px_rgba(34,211,238,0.12)] transition hover:border-cyan-200 hover:bg-cyan-300/25 disabled:cursor-not-allowed disabled:opacity-30 sm:size-10"
                  >
                    {isPlaying ? "Ⅱ" : "▶"}
                  </button>

                  <button
                    type="button"
                    onClick={nextTrack}
                    disabled={tracks.length <= 1}
                    aria-label="Next track"
                    className="text-sm text-white/60 transition hover:text-cyan-200 disabled:cursor-not-allowed disabled:opacity-20"
                  >
                    ▶|
                  </button>
                </div>
              </div>
            </div>

            {/* PROGRESS BAR */}
            <div className="relative mt-4 sm:mt-5">
              <input
                type="range"
                min="0"
                max={duration || 0}
                step="1"
                value={Math.min(currentTime, duration || 0)}
                onChange={handleSeek}
                aria-label="Music progress"
                disabled={!duration}
                style={{
                  background: `linear-gradient(to right, #67e8f9 ${progress}%, rgba(255,255,255,0.18) ${progress}%)`,
                }}
                className="h-1 w-full cursor-pointer appearance-none rounded-full accent-cyan-300 disabled:cursor-not-allowed disabled:opacity-30"
              />

              <div className="mt-2 flex justify-between font-mono text-[8px] tabular-nums tracking-wider text-white/50">
                <span>{formatTime(currentTime)}</span>
                <span>{formatTime(duration)}</span>
              </div>
            </div>

            {/* BOTTOM STATUS */}
            <div className="relative mt-3 flex items-center justify-between border-t border-white/[0.10] pt-3">
              <span className="font-mono text-[8px] tracking-[0.18em] text-white/40">
                MUSIC SYSTEM
              </span>

              <div className="flex items-center gap-2">
                {isPlaying && (
                  <div className="flex h-3 items-end gap-[2px]">
                    <span className="h-2 w-[2px] animate-pulse bg-cyan-300" />
                    <span className="h-3 w-[2px] animate-pulse bg-cyan-300 [animation-delay:150ms]" />
                    <span className="h-1.5 w-[2px] animate-pulse bg-cyan-300 [animation-delay:300ms]" />
                    <span className="h-2.5 w-[2px] animate-pulse bg-cyan-300 [animation-delay:100ms]" />
                  </div>
                )}

                <span className="font-mono text-[8px] tracking-widest text-cyan-200/70">
                  {isPlaying ? "PLAYING" : "STANDBY"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>,
    document.body
  );
}
