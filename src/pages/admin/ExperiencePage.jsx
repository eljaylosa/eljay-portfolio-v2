import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  LoaderCircle,
  BriefcaseBusiness,
  MapPin,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  Eye,
  Clock3,
  ImagePlus,
  Upload,
  Image as ImageIcon,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const BUCKET = "portfolio-media";
const MAX_IMAGE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const EMPTY_FORM = {
  position: "",
  company: "",
  description: "",
  employment_type: "",
  location: "",
  start_date: "",
  end_date: "",
  is_current: false,
  status: "draft",
  display_order: 0,
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111113] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30";

const labelClass =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-400";

export default function ExperiencePage() {
  const [experiences, setExperiences] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingExperience, setEditingExperience] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [removeImage, setRemoveImage] = useState(false);

  const fileInputRef = useRef(null);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadExperiences();
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  async function loadExperiences() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("experiences")
      .select("*")
      .order("display_order", { ascending: true })
      .order("start_date", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
    } else {
      setExperiences(data || []);
    }

    setLoading(false);
  }

  const filteredExperiences = useMemo(() => {
    return experiences.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        (item.position || "").toLowerCase().includes(query) ||
        (item.company || "").toLowerCase().includes(query) ||
        (item.location || "").toLowerCase().includes(query) ||
        (item.employment_type || "").toLowerCase().includes(query);

      const matchesFilter = filter === "all" || item.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [experiences, search, filter]);

  const publishedCount = experiences.filter(
    (item) => item.status === "published"
  ).length;

  const currentCount = experiences.filter((item) => item.is_current).length;

  function updateField(field, value) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));
  }

  function resetImageState() {
    setImageFile(null);
    setImagePreview("");
    setRemoveImage(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function openCreateModal() {
    setEditingExperience(null);
    setForm({
      ...EMPTY_FORM,
      display_order: experiences.length,
    });
    resetImageState();
    setError("");
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingExperience(item);

    setForm({
      position: item.position || "",
      company: item.company || "",
      description: item.description || "",
      employment_type: item.employment_type || "",
      location: item.location || "",
      start_date: item.start_date || "",
      end_date: item.end_date || "",
      is_current: item.is_current || false,
      status: item.status || "draft",
      display_order: item.display_order ?? 0,
    });

    resetImageState();
    setImagePreview(item.image_url || "");
    setError("");
    setModalOpen(true);
  }

  function handleImageSelect(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!ALLOWED_TYPES.includes(file.type)) {
      setError("Please upload a JPG, PNG, or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE) {
      setError("Image must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setError("");

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setRemoveImage(false);
  }

  function clearSelectedImage() {
    setImageFile(null);
    setImagePreview("");
    setRemoveImage(true);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  function showNotice(message) {
    setNotice(message);
    setError("");
  }

  async function uploadExperienceImage(file) {
    const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `experiences/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type,
      });

    if (uploadError) {
      throw new Error(uploadError.message);
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filePath);

    return {
      image_url: data.publicUrl,
      image_path: filePath,
    };
  }

  async function removeStorageImage(path) {
    if (!path) return;

    const { error: storageError } = await supabase.storage
      .from(BUCKET)
      .remove([path]);

    if (storageError) {
      console.error("Storage cleanup failed:", storageError.message);
    }
  }

  async function saveExperience(event) {
    event.preventDefault();

    if (!form.position.trim() || !form.company.trim()) {
      setError("Position and company are required.");
      return;
    }

    if (!form.start_date) {
      setError("Please provide a start date.");
      return;
    }

    if (!form.is_current && form.end_date && form.end_date < form.start_date) {
      setError("End date cannot be earlier than the start date.");
      return;
    }

    setSaving(true);
    setError("");

    let uploadedImage = null;

    try {
      if (imageFile) {
        uploadedImage = await uploadExperienceImage(imageFile);
      }

      const oldImagePath = editingExperience?.image_path || null;

      const imageData = uploadedImage
        ? uploadedImage
        : removeImage
        ? { image_url: null, image_path: null }
        : {
            image_url: editingExperience?.image_url || null,
            image_path: oldImagePath,
          };

      const payload = {
        position: form.position.trim(),
        company: form.company.trim(),
        description: form.description.trim() || null,
        employment_type: form.employment_type.trim() || null,
        location: form.location.trim() || null,
        start_date: form.start_date || null,
        end_date: form.is_current ? null : form.end_date || null,
        is_current: form.is_current,
        status: form.status,
        display_order: Number(form.display_order) || 0,
        ...imageData,
      };

      let result;

      if (editingExperience) {
        result = await supabase
          .from("experiences")
          .update(payload)
          .eq("id", editingExperience.id);
      } else {
        result = await supabase.from("experiences").insert(payload);
      }

      if (result.error) {
        if (uploadedImage?.image_path) {
          await removeStorageImage(uploadedImage.image_path);
        }

        throw new Error(result.error.message);
      }

      // Remove the previous image only after the database update succeeds.
      if (editingExperience && oldImagePath && (uploadedImage || removeImage)) {
        await removeStorageImage(oldImagePath);
      }

      setModalOpen(false);
      setEditingExperience(null);
      setForm(EMPTY_FORM);
      resetImageState();

      showNotice(
        editingExperience
          ? "Experience updated successfully."
          : "Experience added successfully."
      );

      await loadExperiences();
    } catch (saveError) {
      if (uploadedImage?.image_path) {
        await removeStorageImage(uploadedImage.image_path);
      }

      setError(saveError.message || "Something went wrong while saving.");
    } finally {
      setSaving(false);
    }
  }

  async function deleteExperience(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.position}" at ${item.company}?`
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("experiences")
      .delete()
      .eq("id", item.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (item.image_path) {
      await removeStorageImage(item.image_path);
    }

    showNotice("Experience deleted successfully.");
    await loadExperiences();
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingExperience(null);
    setForm(EMPTY_FORM);
    resetImageState();
    setError("");
  }

  function formatDate(date) {
    if (!date) return "";

    return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
      month: "short",
      year: "numeric",
    });
  }

  function getDuration(item) {
    const start = formatDate(item.start_date);
    const end = item.is_current
      ? "Present"
      : formatDate(item.end_date) || "Not specified";

    return start ? `${start} — ${end}` : end;
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <LoaderCircle className="h-6 w-6 animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-[10px] uppercase tracking-[0.25em] text-zinc-600">
            ELJAY STUDIO / PORTFOLIO
          </p>
          <h1 className="mt-3 text-3xl font-semibold tracking-tight text-white">
            Experience
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your professional journey and work history.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-zinc-200"
        >
          <Plus size={17} />
          Add experience
        </button>
      </div>

      {/* Notifications */}
      {notice && (
        <div className="flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-400">
          <CheckCircle2 size={18} />
          {notice}
          <button onClick={() => setNotice("")} className="ml-auto">
            <X size={16} />
          </button>
        </div>
      )}

      {error && !modalOpen && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Total entries</p>
            <BriefcaseBusiness size={19} className="text-zinc-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">
            {experiences.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Published</p>
            <Eye size={19} className="text-emerald-400" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Current positions</p>
            <Clock3 size={19} className="text-zinc-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">
            {currentCount}
          </p>
        </div>
      </div>

      {/* Search and filter */}
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search position, company, location..."
            className={`${inputClass} pl-11`}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          className={`${inputClass} sm:w-48`}
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Experience list */}
      <section className="space-y-4">
        <div>
          <h2 className="font-medium text-white">Work history</h2>
          <p className="mt-1 text-sm text-zinc-500">
            {filteredExperiences.length} of {experiences.length} entries
          </p>
        </div>

        {filteredExperiences.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center">
            <BriefcaseBusiness
              size={28}
              className="mx-auto mb-3 text-zinc-600"
            />
            <p className="text-sm text-zinc-400">
              No experience entries found.
            </p>
            <p className="mt-1 text-xs text-zinc-600">
              Add an experience or adjust your search filters.
            </p>
          </div>
        ) : (
          filteredExperiences.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5 sm:p-6"
            >
              <div className="flex flex-col justify-between gap-5 sm:flex-row">
                <div className="flex min-w-0 gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#18181b] text-zinc-300">
                    {item.image_url ? (
                      <img
                        src={item.image_url}
                        alt={`${item.position} proof`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <BriefcaseBusiness size={21} />
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-white">
                        {item.position}
                      </h3>

                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] ${
                          item.status === "published"
                            ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                            : item.status === "archived"
                            ? "border-zinc-500/20 bg-zinc-500/10 text-zinc-400"
                            : "border-amber-500/20 bg-amber-500/10 text-amber-400"
                        }`}
                      >
                        {item.status}
                      </span>

                      {item.is_current && (
                        <span className="rounded-full border border-blue-500/20 bg-blue-500/10 px-2 py-0.5 text-[10px] text-blue-400">
                          Current
                        </span>
                      )}

                      {item.image_url && (
                        <span className="flex items-center gap-1 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-2 py-0.5 text-[10px] text-cyan-400">
                          <ImageIcon size={11} />
                          Proof attached
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-sm text-zinc-300">{item.company}</p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-zinc-500">
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        {getDuration(item)}
                      </span>

                      {item.location && (
                        <span className="flex items-center gap-1.5">
                          <MapPin size={13} />
                          {item.location}
                        </span>
                      )}

                      {item.employment_type && (
                        <span>{item.employment_type}</span>
                      )}
                    </div>

                    {item.description && (
                      <p className="mt-4 whitespace-pre-line text-sm leading-6 text-zinc-500">
                        {item.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-end gap-1 border-t border-white/5 pt-3 sm:border-0 sm:pt-0">
                  <button
                    onClick={() => openEditModal(item)}
                    title="Edit experience"
                    className="rounded-lg p-2.5 text-zinc-500 transition hover:bg-white/5 hover:text-white"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => deleteExperience(item)}
                    title="Delete experience"
                    className="rounded-lg p-2.5 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <p className="mt-4 border-t border-white/5 pt-3 text-[10px] text-zinc-600">
                Display order: {item.display_order}
              </p>
            </article>
          ))
        )}
      </section>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveExperience}
            className="my-auto w-full max-w-2xl space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {editingExperience ? "Edit experience" : "Add experience"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Add details and proof of your experience.
                </p>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            {error && (
              <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">
                <AlertCircle size={16} />
                {error}
              </div>
            )}

            {/* Proof image uploader */}
            <div>
              <label className={labelClass}>Experience proof image</label>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageSelect}
                className="hidden"
              />

              {imagePreview ? (
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Experience proof preview"
                      className="max-h-72 w-full object-contain"
                    />

                    <button
                      type="button"
                      onClick={clearSelectedImage}
                      disabled={saving}
                      className="absolute right-3 top-3 rounded-lg border border-white/10 bg-black/70 p-2 text-white transition hover:bg-red-500"
                      title="Remove image"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>

                  <div className="flex flex-col gap-3 border-t border-white/10 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <CheckCircle2 size={15} className="text-emerald-400" />
                      {imageFile ? imageFile.name : "Current proof image"}
                    </div>

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={saving}
                      className="flex items-center justify-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5"
                    >
                      <RefreshCw size={14} />
                      Replace image
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={saving}
                  className="flex w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-[#111113] px-5 py-10 text-center transition hover:border-cyan-400/40 hover:bg-cyan-400/[0.03]"
                >
                  <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-zinc-400">
                    <ImagePlus size={23} />
                  </div>

                  <p className="text-sm font-medium text-white">
                    Upload proof image
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    Click to browse or select an image
                  </p>
                  <p className="mt-3 text-[10px] text-zinc-600">
                    JPG, PNG, WEBP · Maximum 10 MB
                  </p>

                  <span className="mt-4 flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-medium text-black">
                    <Upload size={14} />
                    Choose image
                  </span>
                </button>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Position / Job title *</label>
                <input
                  required
                  autoFocus
                  className={inputClass}
                  value={form.position}
                  onChange={(event) =>
                    updateField("position", event.target.value)
                  }
                  placeholder="e.g. Web Developer Intern"
                />
              </div>

              <div>
                <label className={labelClass}>Company / Organization *</label>
                <input
                  required
                  className={inputClass}
                  value={form.company}
                  onChange={(event) =>
                    updateField("company", event.target.value)
                  }
                  placeholder="Company name"
                />
              </div>

              <div>
                <label className={labelClass}>Employment type</label>
                <input
                  className={inputClass}
                  value={form.employment_type}
                  onChange={(event) =>
                    updateField("employment_type", event.target.value)
                  }
                  placeholder="e.g. Internship, Freelance, Part-time"
                />
              </div>

              <div>
                <label className={labelClass}>Location</label>
                <input
                  className={inputClass}
                  value={form.location}
                  onChange={(event) =>
                    updateField("location", event.target.value)
                  }
                  placeholder="e.g. Remote, Bataan, Philippines"
                />
              </div>

              <div>
                <label className={labelClass}>Start date *</label>
                <input
                  required
                  type="date"
                  className={inputClass}
                  value={form.start_date}
                  onChange={(event) =>
                    updateField("start_date", event.target.value)
                  }
                />
              </div>

              <div>
                <label className={labelClass}>End date</label>
                <input
                  type="date"
                  disabled={form.is_current}
                  className={`${inputClass} disabled:opacity-40`}
                  value={form.end_date}
                  onChange={(event) =>
                    updateField("end_date", event.target.value)
                  }
                />
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111113] p-4">
              <input
                type="checkbox"
                checked={form.is_current}
                onChange={(event) => {
                  const checked = event.target.checked;

                  setForm((current) => ({
                    ...current,
                    is_current: checked,
                    end_date: checked ? "" : current.end_date,
                  }));
                }}
                className="h-4 w-4 accent-white"
              />
              <div>
                <p className="text-sm text-white">I currently work here</p>
                <p className="mt-1 text-xs text-zinc-500">
                  The end date will be displayed as Present.
                </p>
              </div>
            </label>

            <div>
              <label className={labelClass}>Description</label>
              <textarea
                rows={5}
                className={`${inputClass} resize-y`}
                value={form.description}
                onChange={(event) =>
                  updateField("description", event.target.value)
                }
                placeholder="Describe your responsibilities, achievements, and contributions..."
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Publishing status</label>
                <select
                  className={inputClass}
                  value={form.status}
                  onChange={(event) =>
                    updateField("status", event.target.value)
                  }
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Display order</label>
                <input
                  type="number"
                  min="0"
                  className={inputClass}
                  value={form.display_order}
                  onChange={(event) =>
                    updateField("display_order", event.target.value)
                  }
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-400 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-zinc-200 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {editingExperience ? "Save changes" : "Create experience"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
