import { useEffect, useMemo, useRef, useState } from "react";
import {
  Music2,
  Upload,
  Search,
  RefreshCw,
  Play,
  Pause,
  Pencil,
  Trash2,
  Star,
  StarOff,
  ChevronUp,
  ChevronDown,
  ImagePlus,
  X,
  Check,
  LoaderCircle,
  Disc3,
  Volume2,
  FileAudio,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const TABLE = "music_tracks";
const BUCKET = "portfolio-music";

const MAX_AUDIO_SIZE = 50 * 1024 * 1024;
const MAX_COVER_SIZE = 5 * 1024 * 1024;

const AUDIO_TYPES = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "audio/aac",
  "audio/x-wav",
];

const COVER_TYPES = ["image/jpeg", "image/png", "image/webp"];

const EMPTY_FORM = {
  title: "",
  artist: "",
  audioFile: null,
  coverFile: null,
  existingAudioPath: "",
  existingCoverPath: "",
  is_active: true,
  is_default: false,
};

function formatTime(seconds = 0) {
  if (!Number.isFinite(Number(seconds)) || Number(seconds) <= 0) {
    return "0:00";
  }

  const minutes = Math.floor(Number(seconds) / 60);
  const remaining = Math.floor(Number(seconds) % 60);

  return `${minutes}:${String(remaining).padStart(2, "0")}`;
}

function getAudioDuration(file) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();

    audio.preload = "metadata";

    const cleanup = () => {
      URL.revokeObjectURL(url);
      audio.onloadedmetadata = null;
      audio.onerror = null;
    };

    audio.onloadedmetadata = () => {
      const duration = Number.isFinite(audio.duration)
        ? Math.round(audio.duration)
        : 0;

      cleanup();
      resolve(duration);
    };

    audio.onerror = () => {
      cleanup();
      resolve(0);
    };

    audio.src = url;
  });
}

function getPublicUrl(path) {
  if (!path) return "";

  if (/^https?:\/\//i.test(path)) return path;

  return supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
}

function createSafeFileName(fileName) {
  return fileName.normalize("NFKD").replace(/[^a-zA-Z0-9._-]/g, "-");
}

function StatCard({ label, value, description, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{label}</p>

        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2">
          <Icon size={18} className="text-zinc-300" />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-zinc-500">{description}</p>
    </div>
  );
}

export default function MusicLibraryPage() {
  const [tracks, setTracks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrack, setEditingTrack] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [playingId, setPlayingId] = useState(null);
  const [audioLoadingId, setAudioLoadingId] = useState(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState("");

  const audioRef = useRef(null);
  const audioInputRef = useRef(null);
  const coverInputRef = useRef(null);
  const notificationTimerRef = useRef(null);

  useEffect(() => {
    fetchTracks();

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.src = "";
        audioRef.current = null;
      }

      if (notificationTimerRef.current) {
        window.clearTimeout(notificationTimerRef.current);
      }
    };
  }, []);

  // Manage local cover preview URL and revoke it when replaced/unmounted.
  useEffect(() => {
    if (!form.coverFile) {
      setCoverPreviewUrl("");
      return;
    }

    const objectUrl = URL.createObjectURL(form.coverFile);
    setCoverPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [form.coverFile]);

  async function fetchTracks() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from(TABLE)
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (fetchError) {
      setError(fetchError.message);
      setTracks([]);
    } else {
      setTracks(data || []);
    }

    setLoading(false);
  }

  const filteredTracks = useMemo(() => {
    return tracks.filter((track) => {
      const query = search.toLowerCase();

      const matchesSearch =
        (track.title || "").toLowerCase().includes(query) ||
        (track.artist || "").toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && track.is_active) ||
        (statusFilter === "inactive" && !track.is_active);

      return matchesSearch && matchesStatus;
    });
  }, [tracks, search, statusFilter]);

  const stats = useMemo(() => {
    return {
      total: tracks.length,
      active: tracks.filter((track) => track.is_active).length,
      inactive: tracks.filter((track) => !track.is_active).length,
      defaults: tracks.filter((track) => track.is_default).length,
    };
  }, [tracks]);

  function notifySuccess(message) {
    setSuccess(message);

    if (notificationTimerRef.current) {
      window.clearTimeout(notificationTimerRef.current);
    }

    notificationTimerRef.current = window.setTimeout(() => {
      setSuccess("");
      notificationTimerRef.current = null;
    }, 3000);
  }

  function openCreateModal() {
    setEditingTrack(null);
    setForm({ ...EMPTY_FORM });
    setError("");
    setModalOpen(true);
  }

  function openEditModal(track) {
    setEditingTrack(track);

    setForm({
      title: track.title || "",
      artist: track.artist || "",
      audioFile: null,
      coverFile: null,
      existingAudioPath: track.audio_path || "",
      existingCoverPath: track.cover_path || "",
      is_active: track.is_active ?? true,
      is_default: track.is_default ?? false,
    });

    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingTrack(null);
    setForm({ ...EMPTY_FORM });
    setError("");

    if (audioInputRef.current) {
      audioInputRef.current.value = "";
    }

    if (coverInputRef.current) {
      coverInputRef.current.value = "";
    }
  }

  function updateForm(key, value) {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  }

  async function uploadStorageFile(file, folder) {
    const safeName = createSafeFileName(file.name);
    const filePath = `${folder}/${crypto.randomUUID()}-${safeName}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) throw uploadError;

    return filePath;
  }

  async function removeStorageFiles(paths) {
    const validPaths = paths.filter(Boolean);

    if (!validPaths.length) return;

    const { error: removeError } = await supabase.storage
      .from(BUCKET)
      .remove(validPaths);

    if (removeError) throw removeError;
  }

  async function saveTrack(event) {
    event.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a track title.");
      return;
    }

    if (!editingTrack && !form.audioFile) {
      setError("Please select an audio file.");
      return;
    }

    if (form.is_default && !form.is_active) {
      setError("The default track must also be active.");
      return;
    }

    if (form.audioFile) {
      if (!AUDIO_TYPES.includes(form.audioFile.type)) {
        setError(
          "Unsupported audio format. Please use MP3, WAV, OGG, or MP4 audio."
        );
        return;
      }

      if (form.audioFile.size > MAX_AUDIO_SIZE) {
        setError("Audio file exceeds the 50 MB limit.");
        return;
      }
    }

    if (form.coverFile) {
      if (!COVER_TYPES.includes(form.coverFile.type)) {
        setError("Cover art must be JPG, PNG, or WEBP.");
        return;
      }

      if (form.coverFile.size > MAX_COVER_SIZE) {
        setError("Cover image exceeds the 5 MB limit.");
        return;
      }
    }

    setSaving(true);
    setError("");

    let uploadedAudioPath = null;
    let uploadedCoverPath = null;

    try {
      let audioPath = form.existingAudioPath;
      let coverPath = form.existingCoverPath;

      if (form.audioFile) {
        uploadedAudioPath = await uploadStorageFile(form.audioFile, "tracks");

        audioPath = uploadedAudioPath;
      }

      if (form.coverFile) {
        uploadedCoverPath = await uploadStorageFile(form.coverFile, "covers");

        coverPath = uploadedCoverPath;
      }

      const durationSeconds = form.audioFile
        ? await getAudioDuration(form.audioFile)
        : editingTrack?.duration_seconds || 0;

      const payload = {
        title: form.title.trim(),
        artist: form.artist.trim() || "Unknown Artist",
        audio_path: audioPath,
        cover_path: coverPath || null,
        is_active: form.is_active,
        updated_at: new Date().toISOString(),
        duration_seconds: durationSeconds,
      };

      let savedTrackId = editingTrack?.id;

      if (editingTrack) {
        const { error: updateError } = await supabase
          .from(TABLE)
          .update(payload)
          .eq("id", editingTrack.id);

        if (updateError) throw updateError;
      } else {
        const nextOrder =
          tracks.length > 0
            ? Math.max(
                ...tracks.map((track) => Number(track.display_order || 0))
              ) + 1
            : 0;

        const { data, error: insertError } = await supabase
          .from(TABLE)
          .insert({
            ...payload,
            display_order: nextOrder,
            is_default: false,
          })
          .select()
          .single();

        if (insertError) throw insertError;

        savedTrackId = data.id;
      }

      // Change the default track only after the track itself is saved.
      if (form.is_default && savedTrackId) {
        const { error: clearDefaultError } = await supabase
          .from(TABLE)
          .update({ is_default: false })
          .eq("is_default", true);

        if (clearDefaultError) throw clearDefaultError;

        const { error: setDefaultError } = await supabase
          .from(TABLE)
          .update({ is_default: true })
          .eq("id", savedTrackId);

        if (setDefaultError) throw setDefaultError;
      } else if (editingTrack?.is_default && !form.is_default) {
        const { error: unsetError } = await supabase
          .from(TABLE)
          .update({ is_default: false })
          .eq("id", editingTrack.id);

        if (unsetError) throw unsetError;
      }

      // Remove replaced files only after database updates succeed.
      const oldFiles = [];

      if (
        form.audioFile &&
        editingTrack?.audio_path &&
        editingTrack.audio_path !== audioPath
      ) {
        oldFiles.push(editingTrack.audio_path);
      }

      if (
        form.coverFile &&
        editingTrack?.cover_path &&
        editingTrack.cover_path !== coverPath
      ) {
        oldFiles.push(editingTrack.cover_path);
      }

      if (oldFiles.length) {
        const { error: cleanupError } = await supabase.storage
          .from(BUCKET)
          .remove(oldFiles);

        if (cleanupError) {
          console.warn("Old music files could not be removed:", cleanupError);
        }
      }

      await fetchTracks();

      setModalOpen(false);
      setEditingTrack(null);
      setForm({ ...EMPTY_FORM });

      if (audioInputRef.current) {
        audioInputRef.current.value = "";
      }

      if (coverInputRef.current) {
        coverInputRef.current.value = "";
      }

      notifySuccess(
        editingTrack
          ? "Track updated successfully."
          : "Track uploaded successfully."
      );
    } catch (saveError) {
      // Remove newly uploaded files if saving failed.
      const rollbackPaths = [uploadedAudioPath, uploadedCoverPath].filter(
        Boolean
      );

      if (rollbackPaths.length) {
        const { error: rollbackError } = await supabase.storage
          .from(BUCKET)
          .remove(rollbackPaths);

        if (rollbackError) {
          console.warn("Storage rollback failed:", rollbackError);
        }
      }

      setError(saveError.message || "Unable to save this track.");
    } finally {
      setSaving(false);
    }
  }

  async function setDefaultTrack(track) {
    if (track.is_default) return;

    if (!track.is_active) {
      setError("Activate this track before setting it as default.");
      return;
    }

    setError("");

    const { error: clearError } = await supabase
      .from(TABLE)
      .update({ is_default: false })
      .eq("is_default", true);

    if (clearError) {
      setError(clearError.message);
      return;
    }

    const { error: updateError } = await supabase
      .from(TABLE)
      .update({
        is_default: true,
        updated_at: new Date().toISOString(),
      })
      .eq("id", track.id)
      .eq("is_active", true);

    if (updateError) {
      setError(updateError.message);
      await fetchTracks();
      return;
    }

    await fetchTracks();
    notifySuccess(`"${track.title}" is now the default track.`);
  }

  async function toggleActive(track) {
    setError("");

    // The default track must remain active.
    if (track.is_active && track.is_default) {
      setError(
        "Set another track as the default before deactivating this one."
      );
      return;
    }

    const { error: updateError } = await supabase
      .from(TABLE)
      .update({
        is_active: !track.is_active,
        updated_at: new Date().toISOString(),
      })
      .eq("id", track.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    await fetchTracks();

    notifySuccess(track.is_active ? "Track deactivated." : "Track activated.");
  }

  async function moveTrack(track, direction) {
    const currentIndex = tracks.findIndex((item) => item.id === track.id);

    const targetIndex = currentIndex + direction;

    if (currentIndex < 0 || targetIndex < 0 || targetIndex >= tracks.length) {
      return;
    }

    const currentTrack = tracks[currentIndex];
    const targetTrack = tracks[targetIndex];

    const firstOrder = Number(currentTrack.display_order || 0);
    const secondOrder = Number(targetTrack.display_order || 0);

    const { error: firstError } = await supabase
      .from(TABLE)
      .update({ display_order: secondOrder })
      .eq("id", currentTrack.id);

    if (firstError) {
      setError(firstError.message);
      return;
    }

    const { error: secondError } = await supabase
      .from(TABLE)
      .update({ display_order: firstOrder })
      .eq("id", targetTrack.id);

    if (secondError) {
      setError(secondError.message);
      await fetchTracks();
      return;
    }

    await fetchTracks();
  }

  async function deleteTrack(track) {
    const confirmed = window.confirm(
      `Permanently delete "${track.title}" and its uploaded files?`
    );

    if (!confirmed) return;

    setError("");

    try {
      // Stop preview before removing the selected track.
      if (playingId === track.id) {
        stopPreview();
      }

      const paths = [track.audio_path, track.cover_path].filter(Boolean);

      // Delete the database record first.
      // If it fails, the Storage files remain untouched.
      const { error: deleteError } = await supabase
        .from(TABLE)
        .delete()
        .eq("id", track.id);

      if (deleteError) throw deleteError;

      try {
        await removeStorageFiles(paths);
      } catch (storageError) {
        console.warn(
          "Track deleted, but some Storage files could not be removed:",
          storageError
        );
      }

      await fetchTracks();
      notifySuccess("Track deleted successfully.");
    } catch (deleteError) {
      setError(deleteError.message || "Unable to delete this track.");
    }
  }

  function stopPreview() {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = "";
      audioRef.current = null;
    }

    setPlayingId(null);
    setAudioLoadingId(null);
  }

  async function togglePreview(track) {
    if (playingId === track.id) {
      stopPreview();
      return;
    }

    stopPreview();
    setAudioLoadingId(track.id);
    setError("");

    try {
      const audio = new Audio(getPublicUrl(track.audio_path));

      audio.preload = "metadata";
      audioRef.current = audio;

      audio.addEventListener("ended", () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayingId(null);
          setAudioLoadingId(null);
        }
      });

      audio.addEventListener("error", () => {
        if (audioRef.current === audio) {
          audioRef.current = null;
          setPlayingId(null);
          setAudioLoadingId(null);
          setError("Unable to preview this audio file.");
        }
      });

      await audio.play();

      if (audioRef.current === audio) {
        setPlayingId(track.id);
        setAudioLoadingId(null);
      }
    } catch (previewError) {
      setAudioLoadingId(null);
      setError(previewError.message || "Unable to play this track.");
    }
  }

  return (
    <div className="space-y-7 text-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Portfolio / Content
          </p>

          <h1 className="text-2xl font-semibold tracking-tight">
            Music Library
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Manage the soundtrack of your portfolio experience.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={fetchTracks}
            disabled={loading || saving}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            type="button"
            onClick={openCreateModal}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
          >
            <Upload size={16} />
            Upload Track
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Tracks"
          value={stats.total}
          description="Tracks in your library"
          icon={Music2}
        />

        <StatCard
          label="Active Tracks"
          value={stats.active}
          description="Visible in the public playlist"
          icon={Volume2}
        />

        <StatCard
          label="Inactive Tracks"
          value={stats.inactive}
          description="Hidden from the public playlist"
          icon={Disc3}
        />

        <StatCard
          label="Default Track"
          value={stats.defaults}
          description="Selected menu soundtrack"
          icon={Star}
        />
      </div>

      {/* NOTIFICATIONS */}
      {error && (
        <div className="flex items-start justify-between gap-3 whitespace-pre-line rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>

          <button type="button" onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <Check size={16} />
          {success}
        </div>
      )}

      {/* FILTERS */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111113] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />

          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search tracks or artists..."
            className="w-full rounded-xl border border-white/10 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-white/10 bg-[#09090b] px-4 py-2.5 text-sm text-zinc-300 outline-none focus:border-white/30"
        >
          <option value="all">All tracks</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      {/* TRACK COLLECTION */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold">Your Soundtrack</h2>

            <p className="mt-1 text-xs text-zinc-500">
              {filteredTracks.length} track(s) found
            </p>
          </div>

          <Music2 size={19} className="text-zinc-500" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading music library...
          </div>
        ) : filteredTracks.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <Music2 size={28} className="text-zinc-500" />
            </div>

            <h3 className="font-medium">No tracks found</h3>

            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              Upload your first track to start building your portfolio
              soundtrack.
            </p>

            <button
              type="button"
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/5"
            >
              <Upload size={16} />
              Upload Track
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredTracks.map((track) => {
              const actualIndex = tracks.findIndex(
                (item) => item.id === track.id
              );

              return (
                <div
                  key={track.id}
                  className="flex flex-col gap-4 p-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center"
                >
                  {/* COVER */}
                  <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
                    {track.cover_path ? (
                      <img
                        src={getPublicUrl(track.cover_path)}
                        alt={`${track.title} cover`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Disc3 size={27} className="text-zinc-500" />
                      </div>
                    )}
                  </div>

                  {/* DETAILS */}
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-semibold text-white">
                        {track.title}
                      </p>

                      {track.is_default && (
                        <span className="rounded-full border border-amber-400/20 bg-amber-400/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-amber-300">
                          Default
                        </span>
                      )}

                      {!track.is_active && (
                        <span className="rounded-full border border-zinc-500/20 bg-zinc-500/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-zinc-400">
                          Inactive
                        </span>
                      )}
                    </div>

                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {track.artist || "Unknown Artist"}
                    </p>

                    <p className="mt-2 text-[10px] text-zinc-600">
                      {formatTime(track.duration_seconds)} · Audio track
                    </p>
                  </div>

                  {/* ACTIONS */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => togglePreview(track)}
                      title={
                        playingId === track.id
                          ? "Stop preview"
                          : "Preview track"
                      }
                      className="rounded-lg border border-white/10 p-2.5 text-zinc-300 transition hover:bg-white/5 hover:text-white"
                    >
                      {audioLoadingId === track.id ? (
                        <LoaderCircle size={16} className="animate-spin" />
                      ) : playingId === track.id ? (
                        <Pause size={16} />
                      ) : (
                        <Play size={16} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDefaultTrack(track)}
                      disabled={track.is_default || !track.is_active}
                      title={
                        track.is_default
                          ? "Current default track"
                          : !track.is_active
                          ? "Activate this track first"
                          : "Set as default"
                      }
                      className="rounded-lg border border-white/10 p-2.5 text-amber-300 transition hover:bg-amber-400/10 disabled:opacity-40"
                    >
                      {track.is_default ? (
                        <Star size={16} fill="currentColor" />
                      ) : (
                        <StarOff size={16} />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => moveTrack(track, -1)}
                      disabled={actualIndex === 0}
                      title="Move up"
                      className="rounded-lg border border-white/10 p-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-30"
                    >
                      <ChevronUp size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => moveTrack(track, 1)}
                      disabled={actualIndex === tracks.length - 1}
                      title="Move down"
                      className="rounded-lg border border-white/10 p-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-30"
                    >
                      <ChevronDown size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleActive(track)}
                      disabled={track.is_default && track.is_active}
                      title={
                        track.is_default && track.is_active
                          ? "Set another default before deactivating"
                          : track.is_active
                          ? "Deactivate track"
                          : "Activate track"
                      }
                      className={`rounded-lg border p-2.5 text-xs transition disabled:cursor-not-allowed disabled:opacity-40 ${
                        track.is_active
                          ? "border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                          : "border-white/10 text-zinc-400 hover:bg-white/5"
                      }`}
                    >
                      {track.is_active ? "ON" : "OFF"}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(track)}
                      title="Edit track"
                      className="rounded-lg border border-white/10 p-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteTrack(track)}
                      title="Delete track"
                      className="rounded-lg border border-red-500/20 p-2.5 text-red-400 transition hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveTrack}
            className="my-auto w-full max-w-xl overflow-hidden rounded-2xl border border-white/10 bg-[#111113] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
                  Music Library
                </p>

                <h2 className="mt-1 font-semibold">
                  {editingTrack ? "Edit Track" : "Upload New Track"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-[70vh] space-y-5 overflow-y-auto p-6">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {/* AUDIO FILE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Audio File{" "}
                  {!editingTrack && <span className="text-red-400">*</span>}
                </label>

                <input
                  ref={audioInputRef}
                  type="file"
                  accept=".mp3,.wav,.ogg,.mp4,.aac,audio/*"
                  className="hidden"
                  onChange={(event) =>
                    updateForm("audioFile", event.target.files?.[0] || null)
                  }
                />

                <button
                  type="button"
                  onClick={() => audioInputRef.current?.click()}
                  className="flex w-full items-center gap-3 rounded-xl border border-dashed border-white/15 bg-[#09090b] p-4 text-left transition hover:border-white/30"
                >
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <FileAudio size={20} className="text-zinc-300" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-zinc-200">
                      {form.audioFile?.name ||
                        (editingTrack
                          ? "Replace current audio file"
                          : "Choose an audio file")}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      MP3, WAV, OGG, MP4 · Maximum 50 MB
                    </p>
                  </div>

                  <Upload size={16} className="text-zinc-500" />
                </button>

                {editingTrack && !form.audioFile && (
                  <p className="mt-2 break-all text-[11px] text-zinc-600">
                    Existing audio: {form.existingAudioPath.split("/").pop()}
                  </p>
                )}
              </div>

              {/* TITLE */}
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Track Title <span className="text-red-400">*</span>
                </label>

                <input
                  required
                  value={form.title}
                  onChange={(event) => updateForm("title", event.target.value)}
                  placeholder="e.g. Color Your Night"
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>

              {/* ARTIST */}
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Artist
                </label>

                <input
                  value={form.artist}
                  onChange={(event) => updateForm("artist", event.target.value)}
                  placeholder="e.g. Artist name"
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>

              {/* COVER ART */}
              <div>
                <label className="mb-2 block text-sm font-medium text-zinc-300">
                  Cover Art
                </label>

                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) =>
                    updateForm("coverFile", event.target.files?.[0] || null)
                  }
                />

                <button
                  type="button"
                  onClick={() => coverInputRef.current?.click()}
                  className="flex w-full items-center gap-3 rounded-xl border border-dashed border-white/15 bg-[#09090b] p-4 text-left transition hover:border-white/30"
                >
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                    <ImagePlus size={20} className="text-zinc-300" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm text-zinc-200">
                      {form.coverFile?.name ||
                        (form.existingCoverPath
                          ? "Replace current cover art"
                          : "Choose cover art")}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      JPG, PNG, WEBP · Maximum 5 MB
                    </p>
                  </div>

                  <Upload size={16} className="text-zinc-500" />
                </button>

                {(coverPreviewUrl || form.existingCoverPath) && (
                  <div className="mt-3 flex items-center gap-3">
                    <img
                      src={
                        coverPreviewUrl || getPublicUrl(form.existingCoverPath)
                      }
                      alt="Cover preview"
                      className="h-14 w-14 rounded-lg border border-white/10 object-cover"
                    />

                    <span className="text-xs text-zinc-500">Cover preview</span>
                  </div>
                )}
              </div>

              {/* SETTINGS */}
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#09090b] p-4">
                <label className="flex cursor-pointer items-center justify-between gap-4">
                  <div>
                    <p className="text-sm text-zinc-200">Active track</p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Make this track available in the public playlist.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.is_active}
                    onChange={(event) => {
                      const isActive = event.target.checked;

                      updateForm("is_active", isActive);

                      if (!isActive) {
                        updateForm("is_default", false);
                      }
                    }}
                    className="h-4 w-4 accent-white"
                  />
                </label>

                <div className="h-px bg-white/10" />

                <label
                  className={`flex items-center justify-between gap-4 ${
                    !form.is_active
                      ? "cursor-not-allowed opacity-40"
                      : "cursor-pointer"
                  }`}
                >
                  <div>
                    <p className="text-sm text-zinc-200">Default track</p>

                    <p className="mt-1 text-xs text-zinc-500">
                      Use this as the main menu soundtrack.
                    </p>
                  </div>

                  <input
                    type="checkbox"
                    checked={form.is_default}
                    disabled={!form.is_active}
                    onChange={(event) =>
                      updateForm("is_default", event.target.checked)
                    }
                    className="h-4 w-4 accent-white"
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-white/10 px-6 py-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
              >
                {saving ? (
                  <>
                    <LoaderCircle size={16} className="animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check size={16} />
                    {editingTrack ? "Save Changes" : "Upload Track"}
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
