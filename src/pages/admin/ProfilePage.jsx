import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Mail,
  MapPin,
  Upload,
  FileText,
  Save,
  Eye,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  X,
  Plus,
  Pencil,
  Trash2,
  Image as ImageIcon,
  Camera,
  ChevronUp,
  ChevronDown,
  Users,
  Sparkles,
  Heart,
  History,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const EMPTY_PROFILE = {
  full_name: "Eljay Losa",
  headline: "",
  bio: "",
  profile_image: "",
  resume_url: "",
  email: "",
  location: "",
  availability: "available",
  status: "draft",
};

const EMPTY_CHARACTER = {
  character_name: "",
  life_stage: "younger",
  age_label: "",
  tagline: "",
  biography: "",
  personality: "",
  memories: "",
  portrait_url: "",
  gallery_urls: [],
  display_order: 0,
  is_visible: false,
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111113] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30";

const labelClass =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-400";

const stages = [
  {
    value: "younger",
    label: "Younger Self",
    description: "Childhood memories and early life.",
    icon: Heart,
  },
  {
    value: "present",
    label: "Present Self",
    description: "Who you are today.",
    icon: UserRound,
  },
  {
    value: "future",
    label: "Future Self",
    description: "The person you're working to become.",
    icon: Sparkles,
  },
];

function getStageLabel(stage) {
  return stages.find((item) => item.value === stage)?.label || stage;
}

function CharacterField({ label, children }) {
  return (
    <div>
      <label className={labelClass}>{label}</label>
      {children}
    </div>
  );
}

export default function ProfilePage() {
  // MAIN PROFILE
  const [profile, setProfile] = useState(EMPTY_PROFILE);
  const [profileId, setProfileId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [resumeFile, setResumeFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [notice, setNotice] = useState(null);
  const [error, setError] = useState("");

  const imageInputRef = useRef(null);
  const resumeInputRef = useRef(null);

  // LIFE STAGE CHARACTERS
  const [characters, setCharacters] = useState([]);
  const [charactersLoading, setCharactersLoading] = useState(true);
  const [characterSaving, setCharacterSaving] = useState(false);
  const [characterError, setCharacterError] = useState("");
  const [characterNotice, setCharacterNotice] = useState("");

  const [editingCharacterId, setEditingCharacterId] = useState(null);
  const [characterForm, setCharacterForm] = useState(EMPTY_CHARACTER);

  const [portraitFile, setPortraitFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [portraitPreview, setPortraitPreview] = useState("");

  const portraitInputRef = useRef(null);
  const galleryInputRef = useRef(null);
  const characterFormRef = useRef(null);

  useEffect(() => {
    loadProfile();
    loadCharacters();
  }, []);

  useEffect(() => {
    if (!imageFile) {
      setImagePreview(profile.profile_image || "");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile, profile.profile_image]);

  useEffect(() => {
    if (!portraitFile) {
      setPortraitPreview(characterForm.portrait_url || "");
      return;
    }

    const previewUrl = URL.createObjectURL(portraitFile);
    setPortraitPreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [portraitFile, characterForm.portrait_url]);

  // --------------------------------------------------
  // SHARED HELPERS
  // --------------------------------------------------

  function updateField(field, value) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function updateCharacterField(field, value) {
    setCharacterForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  async function uploadFile(file, folder, allowedTypes) {
    if (!allowedTypes.includes(file.type)) {
      throw new Error("Unsupported file type.");
    }

    if (file.size > 10 * 1024 * 1024) {
      throw new Error("Files must be smaller than 10 MB.");
    }

    const extension = file.name.split(".").pop()?.toLowerCase() || "file";

    const filePath = `${folder}/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  // --------------------------------------------------
  // MAIN PROFILE
  // --------------------------------------------------

  async function loadProfile() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("profiles")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    if (data) {
      setProfileId(data.id);
      setProfile({
        ...EMPTY_PROFILE,
        ...data,
      });
    }

    setLoading(false);
  }

  async function handleSave(event, nextStatus = profile.status) {
    event?.preventDefault();

    setSaving(true);
    setError("");
    setNotice(null);

    let imageUrl = profile.profile_image;
    let resumeUrl = profile.resume_url;

    try {
      if (imageFile) {
        setUploadingImage(true);

        imageUrl = await uploadFile(imageFile, "profile/images", [
          "image/jpeg",
          "image/png",
          "image/webp",
        ]);

        setUploadingImage(false);
      }

      if (resumeFile) {
        setUploadingResume(true);

        resumeUrl = await uploadFile(resumeFile, "profile/resumes", [
          "application/pdf",
        ]);

        setUploadingResume(false);
      }

      const payload = {
        full_name: profile.full_name.trim(),
        headline: profile.headline.trim(),
        bio: profile.bio.trim(),
        email: profile.email.trim(),
        location: profile.location.trim(),
        profile_image: imageUrl,
        resume_url: resumeUrl,
        availability: profile.availability,
        status: nextStatus,
        updated_at: new Date().toISOString(),
      };

      if (!payload.full_name) {
        throw new Error("Your name is required.");
      }

      let result;

      if (profileId) {
        result = await supabase
          .from("profiles")
          .update(payload)
          .eq("id", profileId)
          .select()
          .single();
      } else {
        result = await supabase
          .from("profiles")
          .insert(payload)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      setProfileId(result.data.id);
      setProfile({
        ...EMPTY_PROFILE,
        ...result.data,
      });

      setImageFile(null);
      setResumeFile(null);

      if (imageInputRef.current) imageInputRef.current.value = "";
      if (resumeInputRef.current) resumeInputRef.current.value = "";

      setNotice(
        nextStatus === "published"
          ? "Your profile has been published successfully."
          : nextStatus === "archived"
          ? "Your profile has been archived."
          : "Your profile has been saved successfully."
      );
    } catch (err) {
      setError(err.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
      setUploadingImage(false);
      setUploadingResume(false);
    }
  }

  function clearImage() {
    setImageFile(null);
    updateField("profile_image", "");

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  }

  function clearResume() {
    setResumeFile(null);
    updateField("resume_url", "");

    if (resumeInputRef.current) {
      resumeInputRef.current.value = "";
    }
  }

  // --------------------------------------------------
  // LIFE STAGE CHARACTER MANAGER
  // --------------------------------------------------

  async function loadCharacters() {
    setCharactersLoading(true);
    setCharacterError("");

    const { data, error: fetchError } = await supabase
      .from("profile_characters")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (fetchError) {
      setCharacterError(fetchError.message);
    } else {
      setCharacters(data || []);
    }

    setCharactersLoading(false);
  }

  function resetCharacterForm() {
    setEditingCharacterId(null);
    setCharacterForm({
      ...EMPTY_CHARACTER,
      display_order: characters.length,
    });
    setPortraitFile(null);
    setGalleryFiles([]);

    if (portraitInputRef.current) {
      portraitInputRef.current.value = "";
    }

    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }

  function startNewCharacter(stage = "younger") {
    setCharacterError("");
    setCharacterNotice("");

    setEditingCharacterId(null);
    setCharacterForm({
      ...EMPTY_CHARACTER,
      life_stage: stage,
      display_order: characters.length,
    });

    setPortraitFile(null);
    setGalleryFiles([]);

    if (portraitInputRef.current) portraitInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";

    characterFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function editCharacter(character) {
    setCharacterError("");
    setCharacterNotice("");

    setEditingCharacterId(character.id);

    setCharacterForm({
      ...EMPTY_CHARACTER,
      ...character,
      gallery_urls: character.gallery_urls || [],
    });

    setPortraitFile(null);
    setGalleryFiles([]);

    if (portraitInputRef.current) portraitInputRef.current.value = "";
    if (galleryInputRef.current) galleryInputRef.current.value = "";

    characterFormRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  function removeGalleryImage(index) {
    setCharacterForm((current) => ({
      ...current,
      gallery_urls: current.gallery_urls.filter(
        (_, imageIndex) => imageIndex !== index
      ),
    }));
  }

  function removeNewGalleryImage(index) {
    setGalleryFiles((current) =>
      current.filter((_, imageIndex) => imageIndex !== index)
    );

    if (galleryInputRef.current) {
      galleryInputRef.current.value = "";
    }
  }

  async function handleCharacterSave(event) {
    event.preventDefault();

    setCharacterSaving(true);
    setCharacterError("");
    setCharacterNotice("");

    try {
      const name = characterForm.character_name.trim();

      if (!name) {
        throw new Error("Please enter a character name.");
      }

      let portraitUrl = characterForm.portrait_url || "";

      if (portraitFile) {
        portraitUrl = await uploadFile(
          portraitFile,
          "profile/characters/portraits",
          ["image/jpeg", "image/png", "image/webp"]
        );
      }

      const uploadedGallery = [];

      for (const file of galleryFiles) {
        const url = await uploadFile(file, "profile/characters/gallery", [
          "image/jpeg",
          "image/png",
          "image/webp",
        ]);

        uploadedGallery.push(url);
      }

      const payload = {
        character_name: name,
        life_stage: characterForm.life_stage,
        age_label: characterForm.age_label.trim(),
        tagline: characterForm.tagline.trim(),
        biography: characterForm.biography.trim(),
        personality: characterForm.personality.trim(),
        memories: characterForm.memories.trim(),
        portrait_url: portraitUrl,
        gallery_urls: [
          ...(characterForm.gallery_urls || []),
          ...uploadedGallery,
        ],
        display_order: Number(characterForm.display_order) || 0,
        is_visible: Boolean(characterForm.is_visible),
        updated_at: new Date().toISOString(),
      };

      let result;

      if (editingCharacterId) {
        result = await supabase
          .from("profile_characters")
          .update(payload)
          .eq("id", editingCharacterId)
          .select()
          .single();
      } else {
        result = await supabase
          .from("profile_characters")
          .insert(payload)
          .select()
          .single();
      }

      if (result.error) throw result.error;

      setCharacterNotice(
        editingCharacterId
          ? "Character version updated successfully."
          : "Character version created successfully."
      );

      resetCharacterForm();
      await loadCharacters();
    } catch (err) {
      setCharacterError(err.message || "Unable to save character.");
    } finally {
      setCharacterSaving(false);
    }
  }

  async function toggleCharacterVisibility(character) {
    setCharacterError("");
    setCharacterNotice("");

    const { error: updateError } = await supabase
      .from("profile_characters")
      .update({
        is_visible: !character.is_visible,
        updated_at: new Date().toISOString(),
      })
      .eq("id", character.id);

    if (updateError) {
      setCharacterError(updateError.message);
      return;
    }

    setCharacterNotice(
      character.is_visible
        ? "Character hidden from public view."
        : "Character published successfully."
    );

    await loadCharacters();
  }

  async function deleteCharacter(character) {
    const confirmed = window.confirm(
      `Delete "${character.character_name}"? This will remove its database record. Uploaded storage files will remain in your bucket.`
    );

    if (!confirmed) return;

    setCharacterError("");
    setCharacterNotice("");

    const { error: deleteError } = await supabase
      .from("profile_characters")
      .delete()
      .eq("id", character.id);

    if (deleteError) {
      setCharacterError(deleteError.message);
      return;
    }

    if (editingCharacterId === character.id) {
      resetCharacterForm();
    }

    setCharacterNotice("Character version deleted.");
    await loadCharacters();
  }

  async function moveCharacter(character, direction) {
    const currentIndex = characters.findIndex(
      (item) => item.id === character.id
    );

    const targetIndex = currentIndex + direction;

    if (targetIndex < 0 || targetIndex >= characters.length) return;

    const target = characters[targetIndex];

    const firstOrder = Number(character.display_order) || 0;
    const secondOrder = Number(target.display_order) || 0;

    const [firstResult, secondResult] = await Promise.all([
      supabase
        .from("profile_characters")
        .update({
          display_order: secondOrder,
          updated_at: new Date().toISOString(),
        })
        .eq("id", character.id),
      supabase
        .from("profile_characters")
        .update({
          display_order: firstOrder,
          updated_at: new Date().toISOString(),
        })
        .eq("id", target.id),
    ]);

    if (firstResult.error || secondResult.error) {
      setCharacterError(
        firstResult.error?.message ||
          secondResult.error?.message ||
          "Unable to reorder characters."
      );
      return;
    }

    await loadCharacters();
  }

  // --------------------------------------------------
  // LOADING
  // --------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <div className="mx-auto max-w-5xl space-y-10 pb-12">
      {/* PAGE HEADING */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-600">
            ELJAY STUDIO / PORTFOLIO
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            Profile
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your personal information and life-stage characters.
          </p>
        </div>

        <span
          className={`w-fit rounded-full border px-3 py-1.5 text-xs ${
            profile.status === "published"
              ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
              : profile.status === "archived"
              ? "border-zinc-500/20 bg-zinc-500/10 text-zinc-400"
              : "border-amber-500/20 bg-amber-500/10 text-amber-400"
          }`}
        >
          Main profile: {profile.status}
        </span>
      </div>

      {/* MAIN PROFILE NOTIFICATIONS */}
      {notice && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-400">
          <CheckCircle2 size={18} />
          {notice}
          <button
            type="button"
            onClick={() => setNotice(null)}
            className="ml-auto"
          >
            <X size={16} />
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* ==================================================
          MAIN PROFILE FORM — EXISTING FUNCTIONALITY
      ================================================== */}

      <div className="space-y-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
            01 / Primary identity
          </p>
          <h2 className="mt-1 text-xl font-medium text-white">Main Profile</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Your primary public portfolio information.
          </p>
        </div>

        <form onSubmit={(event) => handleSave(event)} className="space-y-6">
          {/* PROFILE PHOTO */}
          <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
            <div className="mb-6">
              <h3 className="font-medium text-white">Profile image</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Your main profile photo.
              </p>
            </div>

            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#18181b]">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Profile preview"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <UserRound size={36} className="text-zinc-600" />
                )}
              </div>

              <div className="space-y-3">
                <input
                  ref={imageInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(event) =>
                    setImageFile(event.target.files?.[0] || null)
                  }
                />

                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-white transition hover:bg-white/5"
                >
                  <Upload size={16} />
                  Choose image
                </button>

                <p className="text-xs text-zinc-600">
                  JPG, PNG or WebP. Maximum 10 MB.
                </p>

                {imageFile && (
                  <p className="text-xs text-emerald-400">
                    Selected: {imageFile.name}
                  </p>
                )}

                {(imagePreview || imageFile) && (
                  <button
                    type="button"
                    onClick={clearImage}
                    className="text-xs text-red-400 hover:text-red-300"
                  >
                    Remove image
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* PERSONAL INFORMATION */}
          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
            <div>
              <h3 className="font-medium text-white">Personal information</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Introduce yourself to visitors.
              </p>
            </div>

            <div>
              <label className={labelClass}>Full name *</label>
              <input
                required
                className={inputClass}
                value={profile.full_name}
                onChange={(event) =>
                  updateField("full_name", event.target.value)
                }
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className={labelClass}>Professional headline</label>
              <input
                className={inputClass}
                value={profile.headline || ""}
                onChange={(event) =>
                  updateField("headline", event.target.value)
                }
                placeholder="e.g. IT Student • Aspiring Web Developer"
              />
            </div>

            <div>
              <label className={labelClass}>Biography</label>
              <textarea
                rows={6}
                className={`${inputClass} resize-y`}
                value={profile.bio || ""}
                onChange={(event) => updateField("bio", event.target.value)}
                placeholder="Write something about yourself..."
              />
              <p className="mt-2 text-xs text-zinc-600">
                Tell visitors about your background, interests and goals.
              </p>
            </div>
          </section>

          {/* CONTACT INFORMATION */}
          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
            <div>
              <h3 className="font-medium text-white">Contact information</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Information visitors can use to reach you.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>
                  <span className="flex items-center gap-2">
                    <Mail size={14} />
                    Email address
                  </span>
                </label>
                <input
                  type="email"
                  className={inputClass}
                  value={profile.email || ""}
                  onChange={(event) => updateField("email", event.target.value)}
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label className={labelClass}>
                  <span className="flex items-center gap-2">
                    <MapPin size={14} />
                    Location
                  </span>
                </label>
                <input
                  className={inputClass}
                  value={profile.location || ""}
                  onChange={(event) =>
                    updateField("location", event.target.value)
                  }
                  placeholder="e.g. Bataan, Philippines"
                />
              </div>
            </div>
          </section>

          {/* AVAILABILITY */}
          <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
            <div>
              <h3 className="font-medium text-white">Availability</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Let visitors know your current availability.
              </p>
            </div>

            <div>
              <label className={labelClass}>Current status</label>
              <select
                className={inputClass}
                value={profile.availability || "available"}
                onChange={(event) =>
                  updateField("availability", event.target.value)
                }
              >
                <option value="available">Available for opportunities</option>
                <option value="open_to_work">Open to work</option>
                <option value="not_available">Not currently available</option>
              </select>
            </div>
          </section>

          {/* RESUME */}
          <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
            <div className="mb-6">
              <h3 className="font-medium text-white">Resume / CV</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Upload a PDF version of your resume.
              </p>
            </div>

            <input
              ref={resumeInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={(event) =>
                setResumeFile(event.target.files?.[0] || null)
              }
            />

            <div className="flex flex-col gap-4 rounded-xl border border-dashed border-white/10 bg-[#111113] p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/5 text-zinc-400">
                  <FileText size={21} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm text-white">
                    {resumeFile?.name ||
                      (profile.resume_url
                        ? "Resume uploaded"
                        : "No resume uploaded")}
                  </p>
                  <p className="mt-1 text-xs text-zinc-600">
                    {resumeFile
                      ? "Ready to upload"
                      : profile.resume_url
                      ? "A resume is currently saved."
                      : "PDF files only"}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {profile.resume_url && !resumeFile && (
                  <a
                    href={profile.resume_url}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-xl border border-white/10 px-3 py-2 text-xs text-zinc-300 hover:bg-white/5"
                  >
                    View resume
                  </a>
                )}

                <button
                  type="button"
                  onClick={() => resumeInputRef.current?.click()}
                  className="flex items-center gap-2 rounded-xl border border-white/10 px-3 py-2 text-xs text-white hover:bg-white/5"
                >
                  <Upload size={14} />
                  Choose PDF
                </button>

                {(resumeFile || profile.resume_url) && (
                  <button
                    type="button"
                    onClick={clearResume}
                    className="rounded-xl border border-red-500/20 px-3 py-2 text-xs text-red-400 hover:bg-red-500/5"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* PUBLISHING */}
          <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
            <div className="mb-4">
              <h3 className="font-medium text-white">Publishing status</h3>
              <p className="mt-1 text-sm text-zinc-500">
                Control whether this profile is available publicly.
              </p>
            </div>

            <select
              className={inputClass}
              value={profile.status}
              onChange={(event) => updateField("status", event.target.value)}
            >
              <option value="draft">Draft — Not publicly visible</option>
              <option value="published">Published — Publicly visible</option>
              <option value="archived">Archived — Hidden from public</option>
            </select>
          </section>

          {/* SAVE ACTIONS */}
          <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-zinc-600">
              {profileId ? "Profile record exists." : "New profile record."}
            </p>

            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={saving}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 px-5 py-3 text-sm text-white transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                Save changes
              </button>

              <button
                type="button"
                disabled={saving}
                onClick={() => handleSave(null, "published")}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Eye size={16} />
                )}
                Publish profile
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* ==================================================
          LIFE STAGES CHARACTER MANAGER
      ================================================== */}

      <div className="space-y-6 border-t border-white/10 pt-10">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
              02 / Personal timeline
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">
              Life Stages
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-500">
              Create different versions of yourself throughout your life.
              Visitors will be able to select each version and explore its
              story, personality, and memories.
            </p>
          </div>

          <button
            type="button"
            onClick={() => startNewCharacter()}
            className="flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-sm font-medium text-black transition hover:bg-zinc-200"
          >
            <Plus size={16} />
            Add character
          </button>
        </div>

        {/* STAGE OVERVIEW */}
        <div className="grid gap-3 sm:grid-cols-3">
          {stages.map((stage) => {
            const Icon = stage.icon;
            const count = characters.filter(
              (character) => character.life_stage === stage.value
            ).length;

            return (
              <div
                key={stage.value}
                className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5"
              >
                <div className="flex items-center justify-between">
                  <Icon size={19} className="text-zinc-400" />
                  <span className="text-xs text-zinc-600">
                    {count} {count === 1 ? "version" : "versions"}
                  </span>
                </div>
                <h3 className="mt-5 font-medium text-white">{stage.label}</h3>
                <p className="mt-1 text-xs text-zinc-500">
                  {stage.description}
                </p>
                <button
                  type="button"
                  onClick={() => startNewCharacter(stage.value)}
                  className="mt-4 text-xs text-zinc-300 transition hover:text-white"
                >
                  + Add this stage
                </button>
              </div>
            );
          })}
        </div>

        {/* CHARACTER NOTIFICATIONS */}
        {characterNotice && (
          <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-400">
            <CheckCircle2 size={18} />
            {characterNotice}
            <button
              type="button"
              onClick={() => setCharacterNotice("")}
              className="ml-auto"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {characterError && (
          <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
            <AlertCircle size={18} />
            <span className="min-w-0 break-words">{characterError}</span>
            <button
              type="button"
              onClick={() => setCharacterError("")}
              className="ml-auto"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* CHARACTER LIST */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-medium text-white">Character versions</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Manage the versions displayed in your public portfolio.
              </p>
            </div>

            <span className="text-xs text-zinc-500">
              {characters.length} total
            </span>
          </div>

          {charactersLoading ? (
            <div className="flex min-h-32 items-center justify-center rounded-2xl border border-white/10 bg-[#0e0e10]">
              <LoaderCircle className="animate-spin text-zinc-500" />
            </div>
          ) : characters.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 bg-[#0e0e10] px-6 py-12 text-center">
              <Users size={28} className="mx-auto text-zinc-600" />
              <h3 className="mt-4 font-medium text-white">
                No character versions yet
              </h3>
              <p className="mx-auto mt-2 max-w-sm text-sm text-zinc-500">
                Start by adding your younger self, then build your timeline with
                your present and future self.
              </p>
              <button
                type="button"
                onClick={() => startNewCharacter("younger")}
                className="mt-5 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-black hover:bg-zinc-200"
              >
                Create your first character
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {characters.map((character, index) => (
                <article
                  key={character.id}
                  className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0e0e10] p-4 sm:flex-row sm:items-center"
                >
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#18181b]">
                    {character.portrait_url ? (
                      <img
                        src={character.portrait_url}
                        alt={character.character_name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <UserRound size={28} className="text-zinc-600" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-medium text-white">
                        {character.character_name}
                      </h4>

                      <span className="rounded-full border border-white/10 px-2 py-1 text-[10px] uppercase tracking-wider text-zinc-400">
                        {getStageLabel(character.life_stage)}
                      </span>

                      <span
                        className={`rounded-full px-2 py-1 text-[10px] uppercase tracking-wider ${
                          character.is_visible
                            ? "bg-emerald-500/10 text-emerald-400"
                            : "bg-zinc-500/10 text-zinc-500"
                        }`}
                      >
                        {character.is_visible ? "Published" : "Hidden"}
                      </span>
                    </div>

                    <p className="mt-1 text-sm text-zinc-500">
                      {character.age_label || "Age / era not specified"}
                    </p>

                    {character.tagline && (
                      <p className="mt-2 line-clamp-1 text-xs text-zinc-400">
                        {character.tagline}
                      </p>
                    )}

                    <p className="mt-2 text-[11px] text-zinc-600">
                      {character.gallery_urls?.length || 0} gallery photos
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                    <div className="flex gap-1">
                      <button
                        type="button"
                        title="Move up"
                        disabled={index === 0}
                        onClick={() => moveCharacter(character, -1)}
                        className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:opacity-20"
                      >
                        <ChevronUp size={15} />
                      </button>

                      <button
                        type="button"
                        title="Move down"
                        disabled={index === characters.length - 1}
                        onClick={() => moveCharacter(character, 1)}
                        className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 disabled:opacity-20"
                      >
                        <ChevronDown size={15} />
                      </button>
                    </div>

                    <button
                      type="button"
                      title={
                        character.is_visible
                          ? "Hide character"
                          : "Publish character"
                      }
                      onClick={() => toggleCharacterVisibility(character)}
                      className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      <Eye size={15} />
                    </button>

                    <button
                      type="button"
                      title="Edit character"
                      onClick={() => editCharacter(character)}
                      className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      type="button"
                      title="Delete character"
                      onClick={() => deleteCharacter(character)}
                      className="rounded-lg border border-red-500/20 p-2 text-red-400 transition hover:bg-red-500/10"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* CHARACTER EDITOR */}
        <section
          ref={characterFormRef}
          className="scroll-mt-8 rounded-2xl border border-white/10 bg-[#0e0e10] p-5 sm:p-7"
        >
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                Character editor
              </p>
              <h3 className="mt-2 text-xl font-medium text-white">
                {editingCharacterId
                  ? "Edit character version"
                  : "Create character version"}
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Build a detailed representation of this life stage.
              </p>
            </div>

            {editingCharacterId && (
              <button
                type="button"
                onClick={resetCharacterForm}
                className="flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400 hover:bg-white/5"
              >
                <X size={14} />
                Cancel
              </button>
            )}
          </div>

          <form onSubmit={handleCharacterSave} className="space-y-6">
            {/* IDENTITY */}
            <div className="grid gap-5 sm:grid-cols-2">
              <CharacterField label="Character name *">
                <input
                  required
                  className={inputClass}
                  value={characterForm.character_name}
                  onChange={(event) =>
                    updateCharacterField("character_name", event.target.value)
                  }
                  placeholder="e.g. Younger Eljay"
                />
              </CharacterField>

              <CharacterField label="Life stage">
                <select
                  className={inputClass}
                  value={characterForm.life_stage}
                  onChange={(event) =>
                    updateCharacterField("life_stage", event.target.value)
                  }
                >
                  {stages.map((stage) => (
                    <option key={stage.value} value={stage.value}>
                      {stage.label}
                    </option>
                  ))}
                </select>
              </CharacterField>

              <CharacterField label="Age / era">
                <input
                  className={inputClass}
                  value={characterForm.age_label || ""}
                  onChange={(event) =>
                    updateCharacterField("age_label", event.target.value)
                  }
                  placeholder="e.g. Childhood / 2008–2015"
                />
              </CharacterField>

              <CharacterField label="Tagline">
                <input
                  className={inputClass}
                  value={characterForm.tagline || ""}
                  onChange={(event) =>
                    updateCharacterField("tagline", event.target.value)
                  }
                  placeholder="A short description of this version..."
                />
              </CharacterField>
            </div>

            {/* PORTRAIT */}
            <div className="border-t border-white/10 pt-6">
              <div className="mb-4">
                <h4 className="flex items-center gap-2 text-sm font-medium text-white">
                  <Camera size={16} />
                  Character portrait
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  The main photo representing this life stage. For Younger Self,
                  upload an actual childhood photograph.
                </p>
              </div>

              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="flex h-36 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-[#18181b]">
                  {portraitPreview ? (
                    <img
                      src={portraitPreview}
                      alt="Character portrait preview"
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <ImageIcon size={34} className="text-zinc-600" />
                  )}
                </div>

                <div className="space-y-3">
                  <input
                    ref={portraitInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(event) =>
                      setPortraitFile(event.target.files?.[0] || null)
                    }
                  />

                  <button
                    type="button"
                    onClick={() => portraitInputRef.current?.click()}
                    className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-white hover:bg-white/5"
                  >
                    <Upload size={15} />
                    Choose portrait
                  </button>

                  <p className="text-xs text-zinc-600">
                    JPG, PNG or WebP. Maximum 10 MB.
                  </p>

                  {portraitFile && (
                    <p className="text-xs text-emerald-400">
                      Selected: {portraitFile.name}
                    </p>
                  )}

                  {portraitPreview && (
                    <button
                      type="button"
                      onClick={() => {
                        setPortraitFile(null);
                        updateCharacterField("portrait_url", "");

                        if (portraitInputRef.current) {
                          portraitInputRef.current.value = "";
                        }
                      }}
                      className="text-xs text-red-400 hover:text-red-300"
                    >
                      Remove portrait
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* BIOGRAPHY */}
            <div className="border-t border-white/10 pt-6">
              <div className="mb-5">
                <h4 className="font-medium text-white">Character story</h4>
                <p className="mt-1 text-xs text-zinc-500">
                  Describe this version of yourself.
                </p>
              </div>

              <div className="space-y-5">
                <CharacterField label="Biography">
                  <textarea
                    rows={5}
                    className={`${inputClass} resize-y`}
                    value={characterForm.biography || ""}
                    onChange={(event) =>
                      updateCharacterField("biography", event.target.value)
                    }
                    placeholder="Tell the story of this stage in your life..."
                  />
                </CharacterField>

                <CharacterField label="Personality">
                  <textarea
                    rows={4}
                    className={`${inputClass} resize-y`}
                    value={characterForm.personality || ""}
                    onChange={(event) =>
                      updateCharacterField("personality", event.target.value)
                    }
                    placeholder="What were/are you like? Your traits, interests, habits..."
                  />
                </CharacterField>

                <CharacterField label="Memories">
                  <textarea
                    rows={5}
                    className={`${inputClass} resize-y`}
                    value={characterForm.memories || ""}
                    onChange={(event) =>
                      updateCharacterField("memories", event.target.value)
                    }
                    placeholder="Important moments, childhood memories, experiences, and milestones..."
                  />
                </CharacterField>
              </div>
            </div>

            {/* GALLERY */}
            <div className="border-t border-white/10 pt-6">
              <div className="mb-4">
                <h4 className="flex items-center gap-2 font-medium text-white">
                  <ImageIcon size={16} />
                  Photo gallery
                </h4>
                <p className="mt-1 text-xs text-zinc-500">
                  Add additional photos and memories for this character.
                </p>
              </div>

              <input
                ref={galleryInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                className="hidden"
                onChange={(event) => {
                  const files = Array.from(event.target.files || []);
                  setGalleryFiles((current) => [...current, ...files]);
                  event.target.value = "";
                }}
              />

              <button
                type="button"
                onClick={() => galleryInputRef.current?.click()}
                className="flex items-center gap-2 rounded-xl border border-dashed border-white/15 px-4 py-3 text-sm text-zinc-300 transition hover:border-white/30 hover:bg-white/5"
              >
                <Plus size={16} />
                Add gallery photos
              </button>

              {/* EXISTING GALLERY */}
              {characterForm.gallery_urls?.length > 0 && (
                <div className="mt-5">
                  <p className="mb-3 text-xs text-zinc-500">Saved photos</p>

                  <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
                    {characterForm.gallery_urls.map((url, index) => (
                      <div
                        key={`${url}-${index}`}
                        className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-[#18181b]"
                      >
                        <img
                          src={url}
                          alt={`Gallery image ${index + 1}`}
                          className="h-full w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeGalleryImage(index)}
                          title="Remove from gallery"
                          className="absolute right-2 top-2 rounded-lg bg-black/75 p-1.5 text-white opacity-100 transition hover:bg-red-500 sm:opacity-0 sm:group-hover:opacity-100"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* NEW GALLERY FILES */}
              {galleryFiles.length > 0 && (
                <div className="mt-5">
                  <p className="mb-3 text-xs text-emerald-400">
                    {galleryFiles.length} new photo(s) ready to upload
                  </p>

                  <div className="space-y-2">
                    {galleryFiles.map((file, index) => (
                      <div
                        key={`${file.name}-${index}`}
                        className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#111113] px-3 py-2"
                      >
                        <span className="min-w-0 truncate text-xs text-zinc-300">
                          {file.name}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeNewGalleryImage(index)}
                          className="shrink-0 text-zinc-500 hover:text-red-400"
                        >
                          <X size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <p className="mt-3 text-[11px] text-zinc-600">
                Images are uploaded to your portfolio-media storage bucket when
                you save this character.
              </p>
            </div>

            {/* DISPLAY SETTINGS */}
            <div className="border-t border-white/10 pt-6">
              <h4 className="mb-5 font-medium text-white">Display settings</h4>

              <div className="grid gap-5 sm:grid-cols-2">
                <CharacterField label="Display order">
                  <input
                    type="number"
                    min="0"
                    className={inputClass}
                    value={characterForm.display_order}
                    onChange={(event) =>
                      updateCharacterField("display_order", event.target.value)
                    }
                  />
                  <p className="mt-2 text-[11px] text-zinc-600">
                    Lower numbers appear earlier in the timeline.
                  </p>
                </CharacterField>

                <div className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#111113] p-4">
                  <div>
                    <p className="text-sm font-medium text-white">
                      Public visibility
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      Allow visitors to see this character.
                    </p>
                  </div>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={characterForm.is_visible}
                    onClick={() =>
                      updateCharacterField(
                        "is_visible",
                        !characterForm.is_visible
                      )
                    }
                    className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                      characterForm.is_visible
                        ? "bg-emerald-500"
                        : "bg-zinc-700"
                    }`}
                  >
                    <span
                      className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                        characterForm.is_visible ? "left-6" : "left-1"
                      }`}
                    />
                  </button>
                </div>
              </div>
            </div>

            {/* SAVE CHARACTER */}
            <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <button
                type="button"
                onClick={resetCharacterForm}
                className="rounded-xl border border-white/10 px-5 py-3 text-sm text-zinc-300 hover:bg-white/5"
              >
                Reset form
              </button>

              <button
                type="submit"
                disabled={characterSaving}
                className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {characterSaving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {editingCharacterId ? "Update character" : "Create character"}
              </button>
            </div>
          </form>
        </section>

        {/* INFORMATION */}
        <div className="flex items-start gap-3 rounded-xl border border-white/10 bg-[#0e0e10] p-4">
          <History size={17} className="mt-0.5 shrink-0 text-zinc-500" />
          <div>
            <p className="text-xs font-medium text-zinc-300">
              About your life-stage characters
            </p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-500">
              These character versions are separate from your Main Profile.
              Publishing a character makes it available to the public character
              selector, while hiding it keeps it out of the public view without
              deleting its information.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
