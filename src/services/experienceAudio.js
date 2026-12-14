const AUDIO_FILES = {
  menu: "/audio/menu-bgm.mp3",
  section: "/audio/section-bgm.mp3",
  hover: "/audio/hover.mp3",
  confirm: "/audio/confirm.mp3",
  back: "/audio/back.mp3",
  transition: "/audio/transition.mp3",
};

let currentMusic = null;
let musicVolume = 0.35;
let sfxVolume = 0.65;
let muted = false;

function createAudio(path, loop = false) {
  const audio = new Audio(path);
  audio.loop = loop;
  audio.preload = "auto";
  return audio;
}

export function setAudioSettings(settings = {}) {
  if (typeof settings.musicVolume === "number") {
    musicVolume = settings.musicVolume;
  }

  if (typeof settings.sfxVolume === "number") {
    sfxVolume = settings.sfxVolume;
  }

  if (typeof settings.muted === "boolean") {
    muted = settings.muted;
  }

  if (currentMusic) {
    currentMusic.volume = muted ? 0 : musicVolume;
  }
}

export function getAudioSettings() {
  return { musicVolume, sfxVolume, muted };
}

export function playSfx(name) {
  if (muted || !AUDIO_FILES[name]) return;

  const audio = createAudio(AUDIO_FILES[name]);
  audio.volume = sfxVolume;

  audio.play().catch(() => {
    // Browser may block playback until the user interacts.
  });
}

export function playMusic(name, fadeDuration = 700) {
  const path = AUDIO_FILES[name];

  if (!path) return;

  if (currentMusic?.src.endsWith(path)) {
    if (currentMusic.paused) {
      currentMusic.play().catch(() => {});
    }
    return;
  }

  const previousMusic = currentMusic;
  const nextMusic = createAudio(path, true);

  nextMusic.volume = 0;
  currentMusic = nextMusic;

  nextMusic
    .play()
    .then(() => {
      const steps = 20;
      const interval = fadeDuration / steps;
      let step = 0;

      const fade = setInterval(() => {
        step += 1;

        const progress = Math.min(step / steps, 1);

        nextMusic.volume = muted ? 0 : Math.min(musicVolume * progress, 1);

        if (previousMusic) {
          previousMusic.volume = muted
            ? 0
            : Math.max(musicVolume * (1 - progress), 0);
        }

        if (progress >= 1) {
          clearInterval(fade);
          previousMusic?.pause();
          previousMusic?.removeAttribute("src");
        }
      }, interval);
    })
    .catch(() => {
      if (currentMusic === nextMusic) {
        currentMusic = previousMusic;
      }
    });
}

export function stopMusic() {
  if (!currentMusic) return;

  currentMusic.pause();
  currentMusic.currentTime = 0;
  currentMusic = null;
}
