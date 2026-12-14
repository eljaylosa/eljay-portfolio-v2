import { useEffect, useRef, useState } from "react";
import {
  UserRound,
  Mail,
  MapPin,
  Upload,
  FileText,
  Image as ImageIcon,
  Save,
  Eye,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  X,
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

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111113] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30";

const labelClass =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-400";

export default function ProfilePage() {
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

  useEffect(() => {
    loadProfile();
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

  function updateField(field, value) {
    setProfile((current) => ({
      ...current,
      [field]: value,
    }));
  }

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

  async function uploadFile(file, folder, allowedTypes) {
    if (!allowedTypes.includes(file.type)) {
      throw new Error("Unsupported file type.");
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

      if (imageInputRef.current) {
        imageInputRef.current.value = "";
      }

      if (resumeInputRef.current) {
        resumeInputRef.current.value = "";
      }

      setNotice(
        nextStatus === "published"
          ? "Your profile has been published successfully."
          : nextStatus === "archived"
          ? "Your profile has been archived."
          : "Your profile has been saved successfully."
      );
    } catch (err) {
      setUploadingImage(false);
      setUploadingResume(false);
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

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 pb-12">
      {/* Page heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-600">
            ELJAY STUDIO / PORTFOLIO
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            Profile
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your personal information and public profile.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`rounded-full border px-3 py-1.5 text-xs ${
              profile.status === "published"
                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                : profile.status === "archived"
                ? "border-zinc-500/20 bg-zinc-500/10 text-zinc-400"
                : "border-amber-500/20 bg-amber-500/10 text-amber-400"
            }`}
          >
            {profile.status}
          </span>
        </div>
      </div>

      {/* Notifications */}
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

      <form onSubmit={(event) => handleSave(event)} className="space-y-6">
        {/* Profile photo */}
        <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
          <div className="mb-6">
            <h2 className="font-medium text-white">Profile image</h2>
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

        {/* Basic information */}
        <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
          <div>
            <h2 className="font-medium text-white">Personal information</h2>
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
              onChange={(event) => updateField("full_name", event.target.value)}
              placeholder="Your full name"
            />
          </div>

          <div>
            <label className={labelClass}>Professional headline</label>
            <input
              className={inputClass}
              value={profile.headline || ""}
              onChange={(event) => updateField("headline", event.target.value)}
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

        {/* Contact information */}
        <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
          <div>
            <h2 className="font-medium text-white">Contact information</h2>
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

        {/* Availability */}
        <section className="space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
          <div>
            <h2 className="font-medium text-white">Availability</h2>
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

        {/* Resume */}
        <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
          <div className="mb-6">
            <h2 className="font-medium text-white">Resume / CV</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Upload a PDF version of your resume.
            </p>
          </div>

          <input
            ref={resumeInputRef}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(event) => setResumeFile(event.target.files?.[0] || null)}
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

        {/* Publishing */}
        <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
          <div className="mb-4">
            <h2 className="font-medium text-white">Publishing status</h2>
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

        {/* Save actions */}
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
  );
}
