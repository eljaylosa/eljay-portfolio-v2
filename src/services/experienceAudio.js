const AUDIO_FILES = {
  hover: "/audio/hover.mp3",
  confirm: "/audio/confirm.mp3",
  back: "/audio/back.mp3",
  transition: "/audio/transition.mp3",
};

let currentMusic = null;
let currentMusicKey = null;
let currentTrack = null;

let musicVolume = 0.35;
let sfxVolume = 0.65;
let muted = false;

let playlistTracks = [];
let selectedTrack = null;

let fadeTimer = null;
let musicListeners = new Set();
let activeSfx = new Set();

function clampVolume(value) {
  return Math.min(Math.max(value, 0), 1);
}

function createAudio(path, loop = false) {
  const audio = new Audio(path);
  audio.loop = loop;
  audio.preload = "auto";
  return audio;
}

function getTrackUrl(track) {
  if (!track?.audio_path) return "";
  return track.audio_path;
}

function emitMusicState(extra = {}) {
  const state = getMusicSnapshot();

  musicListeners.forEach((listener) => {
    listener({ ...state, ...extra });
  });
}

function clearFade() {
  if (fadeTimer) {
    clearInterval(fadeTimer);
    fadeTimer = null;
  }
}

function stopAudio(audio) {
  if (!audio) return;

  audio.pause();
  audio.removeAttribute("src");
  audio.load();
}

function fadeTo(audio, targetVolume, duration = 700, onComplete) {
  if (!audio) {
    onComplete?.();
    return;
  }

  clearFade();

  const startVolume = audio.volume;
  const target = clampVolume(targetVolume);

  if (duration <= 0) {
    audio.volume = target;
    onComplete?.();
    return;
  }

  const steps = 20;
  const interval = duration / steps;
  let step = 0;

  fadeTimer = setInterval(() => {
    step += 1;

    const progress = Math.min(step / steps, 1);

    audio.volume = startVolume + (target - startVolume) * progress;

    if (progress >= 1) {
      clearFade();
      onComplete?.();
    }
  }, interval);
}

function stopCurrentMusic() {
  clearFade();

  if (!currentMusic) return;

  stopAudio(currentMusic);

  currentMusic = null;
  currentMusicKey = null;
  currentTrack = null;
}

function startMusic(path, key, track = null, fadeDuration = 700) {
  if (!path) return;

  if (currentMusic && currentMusicKey === key) {
    if (currentMusic.paused && !muted) {
      currentMusic.play().catch(() => {});
    }

    emitMusicState();
    return;
  }

  clearFade();

  const previousMusic = currentMusic;
  const nextMusic = createAudio(path, false);

  nextMusic.volume = 0;

  currentMusic = nextMusic;
  currentMusicKey = key;
  currentTrack = track;

  nextMusic.addEventListener("timeupdate", () => emitMusicState());
  nextMusic.addEventListener("loadedmetadata", () => emitMusicState());
  nextMusic.addEventListener("play", () => emitMusicState());
  nextMusic.addEventListener("pause", () => emitMusicState());
  nextMusic.addEventListener("ended", () => emitMusicState({ ended: true }));

  nextMusic
    .play()
    .then(() => {
      const steps = 20;
      const interval = Math.max(fadeDuration / steps, 1);
      let step = 0;

      fadeTimer = setInterval(() => {
        step += 1;

        const progress = Math.min(step / steps, 1);

        nextMusic.volume = muted ? 0 : clampVolume(musicVolume * progress);

        if (previousMusic) {
          previousMusic.volume = muted
            ? 0
            : clampVolume(musicVolume * (1 - progress));
        }

        if (progress >= 1) {
          clearFade();
          stopAudio(previousMusic);
          emitMusicState();
        }
      }, interval);
    })
    .catch((error) => {
      console.error("[Audio] Music playback failed:", error);

      if (currentMusic === nextMusic) {
        stopAudio(nextMusic);

        currentMusic = previousMusic;
        currentMusicKey = previousMusic ? null : null;
        currentTrack = null;
      }

      emitMusicState();
    });

  emitMusicState();
}

export function setAudioSettings(settings = {}) {
  if (typeof settings.musicVolume === "number") {
    musicVolume = clampVolume(settings.musicVolume);
  }

  if (typeof settings.sfxVolume === "number") {
    sfxVolume = clampVolume(settings.sfxVolume);
  }

  if (typeof settings.muted === "boolean") {
    muted = settings.muted;
  }

  if (currentMusic) {
    currentMusic.volume = muted ? 0 : musicVolume;
  }

  activeSfx.forEach((audio) => {
    audio.volume = muted ? 0 : sfxVolume;
  });

  emitMusicState();
}

export function getAudioSettings() {
  return {
    musicVolume,
    sfxVolume,
    muted,
  };
}

export function subscribeMusic(listener) {
  musicListeners.add(listener);

  return () => {
    musicListeners.delete(listener);
  };
}

export function getMusicSnapshot() {
  return {
    isPlaying: Boolean(currentMusic && !currentMusic.paused),
    currentTime: currentMusic?.currentTime || 0,
    duration: currentMusic?.duration || 0,
    currentTrack,
    currentMusicKey,
    muted,
    hasTracks: playlistTracks.length > 0,
    selectedTrack,
  };
}

export function setPlaylistTracks(tracks = []) {
  playlistTracks = Array.isArray(tracks) ? tracks : [];

  const activeTracks = playlistTracks.filter(
    (track) => track.is_active !== false
  );

  const defaultTrack =
    activeTracks.find((track) => track.is_default) || activeTracks[0] || null;

  const selectedStillExists = activeTracks.some(
    (track) => track.id === selectedTrack?.id
  );

  if (!selectedStillExists) {
    selectedTrack = defaultTrack;
  }

  // Replace an old selected track if the playlist has changed.
  if (currentMusicKey?.startsWith("track:")) {
    const updatedTrack = activeTracks.find(
      (track) => track.id === currentTrack?.id
    );

    if (updatedTrack) {
      currentTrack = updatedTrack;
      selectedTrack = updatedTrack;
    } else {
      stopCurrentMusic();
    }
  }

  emitMusicState();
}

export function getPlaylistTracks() {
  return playlistTracks.filter((track) => track.is_active !== false);
}

export function getSelectedTrack() {
  return selectedTrack;
}

export function playTrack(track, fadeDuration = 700) {
  if (!track?.audio_path) return;

  selectedTrack = track;

  const path = getTrackUrl(track);

  startMusic(path, `track:${track.id}`, track, fadeDuration);
}

export function playMusic(name, fadeDuration = 700) {
  // Menu music now comes exclusively from the Admin playlist.
  if (name === "menu") {
    if (selectedTrack) {
      playTrack(selectedTrack, fadeDuration);
    } else {
      stopCurrentMusic();
      emitMusicState();
    }

    return;
  }

  // No hardcoded section BGM anymore.
  if (name === "section") {
    return;
  }
}

export function toggleMusicPlayback() {
  if (!currentMusic) {
    if (selectedTrack) {
      playTrack(selectedTrack);
    }

    return;
  }

  if (currentMusic.paused) {
    currentMusic.play().catch((error) => {
      console.error("[Audio] Playback failed:", error);
    });
  } else {
    currentMusic.pause();
  }

  emitMusicState();
}

export function seekMusic(time) {
  if (!currentMusic || !Number.isFinite(time)) return;

  currentMusic.currentTime = Math.max(
    0,
    Math.min(time, currentMusic.duration || 0)
  );

  emitMusicState();
}

export function playNextTrack() {
  const tracks = getPlaylistTracks();

  if (!tracks.length) return;

  const currentIndex = tracks.findIndex(
    (track) => track.id === selectedTrack?.id
  );

  const nextIndex = currentIndex < 0 ? 0 : (currentIndex + 1) % tracks.length;

  playTrack(tracks[nextIndex]);
}

export function playPreviousTrack() {
  const tracks = getPlaylistTracks();

  if (!tracks.length) return;

  const currentIndex = tracks.findIndex(
    (track) => track.id === selectedTrack?.id
  );

  const previousIndex =
    currentIndex <= 0 ? tracks.length - 1 : currentIndex - 1;

  playTrack(tracks[previousIndex]);
}

export function playSfx(name) {
  if (muted || !AUDIO_FILES[name]) return;

  const audio = createAudio(AUDIO_FILES[name]);

  audio.volume = sfxVolume;
  activeSfx.add(audio);

  const cleanup = () => {
    activeSfx.delete(audio);
  };

  audio.addEventListener("ended", cleanup, { once: true });
  audio.addEventListener("error", cleanup, { once: true });

  audio.play().catch(() => cleanup());
}

export function stopMusic() {
  stopCurrentMusic();
  emitMusicState();
}
