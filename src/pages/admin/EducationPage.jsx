import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  GraduationCap,
  Pencil,
  Trash2,
  X,
  LoaderCircle,
  CalendarDays,
  MapPin,
  BookOpen,
  Eye,
  EyeOff,
  ChevronDown,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const EMPTY_FORM = {
  institution: "",
  degree: "",
  field_of_study: "",
  description: "",
  start_date: "",
  end_date: "",
  is_current: false,
  status: "draft",
  display_order: 0,
};

function formatDate(date) {
  if (!date) return "Present";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

function getDuration(item) {
  const start = formatDate(item.start_date);
  const end = item.is_current ? "Present" : formatDate(item.end_date);

  return `${start} — ${end}`;
}

export default function EducationPage() {
  const [education, setEducation] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    fetchEducation();
  }, []);

  async function fetchEducation() {
    setLoading(true);
    setError("");

    const { data, error } = await supabase
      .from("education")
      .select("*")
      .order("display_order", { ascending: true })
      .order("start_date", { ascending: false });

    if (error) {
      setError(error.message);
    } else {
      setEducation(data || []);
    }

    setLoading(false);
  }

  const filteredEducation = useMemo(() => {
    return education.filter((item) => {
      const keyword = search.toLowerCase();

      const matchesSearch =
        item.institution?.toLowerCase().includes(keyword) ||
        item.degree?.toLowerCase().includes(keyword) ||
        item.field_of_study?.toLowerCase().includes(keyword) ||
        item.description?.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [education, search, statusFilter]);

  const stats = {
    total: education.length,
    published: education.filter((item) => item.status === "published").length,
    current: education.filter((item) => item.is_current).length,
  };

  function openCreateModal() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      display_order: education.length,
    });
    setError("");
    setModalOpen(true);
  }

  function openEditModal(item) {
    setEditingId(item.id);
    setForm({
      institution: item.institution || "",
      degree: item.degree || "",
      field_of_study: item.field_of_study || "",
      description: item.description || "",
      start_date: item.start_date || "",
      end_date: item.end_date || "",
      is_current: item.is_current || false,
      status: item.status || "draft",
      display_order: item.display_order ?? 0,
    });
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!form.institution.trim()) {
      setError("Please enter the institution name.");
      return;
    }

    if (!form.degree.trim()) {
      setError("Please enter the degree or qualification.");
      return;
    }

    if (
      form.start_date &&
      form.end_date &&
      !form.is_current &&
      form.end_date < form.start_date
    ) {
      setError("End date cannot be earlier than start date.");
      return;
    }

    setSaving(true);

    const payload = {
      institution: form.institution.trim(),
      degree: form.degree.trim(),
      field_of_study: form.field_of_study.trim() || null,
      description: form.description.trim() || null,
      start_date: form.start_date || null,
      end_date: form.is_current ? null : form.end_date || null,
      is_current: form.is_current,
      status: form.status,
      display_order: Number(form.display_order) || 0,
    };

    const result = editingId
      ? await supabase.from("education").update(payload).eq("id", editingId)
      : await supabase.from("education").insert(payload);

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSaving(false);
    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSuccess(
      editingId
        ? "Education record updated successfully."
        : "Education record added successfully."
    );

    await fetchEducation();
  }

  async function handleDelete(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete the education record from "${item.institution}"?`
    );

    if (!confirmed) return;

    setError("");
    setSuccess("");

    const { error } = await supabase
      .from("education")
      .delete()
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess("Education record deleted successfully.");
    await fetchEducation();
  }

  async function toggleVisibility(item) {
    const newStatus = item.status === "published" ? "draft" : "published";

    const { error } = await supabase
      .from("education")
      .update({ status: newStatus })
      .eq("id", item.id);

    if (error) {
      setError(error.message);
      return;
    }

    setSuccess(
      newStatus === "published"
        ? "Education record published."
        : "Education record moved to drafts."
    );

    await fetchEducation();
  }

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm text-zinc-500">
            <GraduationCap size={16} />
            <span>Portfolio / Education</span>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight">
            Education Management
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Manage your academic background and qualifications.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
        >
          <Plus size={17} />
          Add Education
        </button>
      </div>

      {/* Alerts */}
      {error && !modalOpen && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">
          <span>{success}</span>
          <button onClick={() => setSuccess("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          label="Total Records"
          value={stats.total}
          icon={GraduationCap}
        />
        <StatCard label="Published" value={stats.published} icon={Eye} />
        <StatCard
          label="Currently Studying"
          value={stats.current}
          icon={BookOpen}
        />
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111113] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search institution, degree, or field of study..."
            className="w-full rounded-xl border border-white/10 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30"
          />
        </div>

        <div className="relative sm:w-44">
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="w-full appearance-none rounded-xl border border-white/10 bg-[#09090b] px-4 py-2.5 text-sm text-zinc-300 outline-none focus:border-white/30"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <ChevronDown
            size={15}
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
        </div>
      </div>

      {/* Education Records */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-medium">Academic Background</h2>
            <p className="mt-1 text-xs text-zinc-500">
              {filteredEducation.length} record
              {filteredEducation.length !== 1 ? "s" : ""}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading education records...
          </div>
        ) : filteredEducation.length === 0 ? (
          <div className="px-5 py-16 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.03]">
              <GraduationCap size={25} className="text-zinc-500" />
            </div>

            <h3 className="font-medium">No education records found</h3>
            <p className="mt-1 text-sm text-zinc-500">
              {search || statusFilter !== "all"
                ? "Try changing your search or filter."
                : "Add your academic background to get started."}
            </p>

            {!search && statusFilter === "all" && (
              <button
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm transition hover:bg-white/5"
              >
                <Plus size={16} />
                Add your first record
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredEducation.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-4 px-5 py-5 transition hover:bg-white/[0.02] sm:flex-row sm:items-start"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                  <GraduationCap size={22} className="text-zinc-300" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium">{item.institution}</h3>

                    <StatusBadge status={item.status} />

                    {item.is_current && (
                      <span className="rounded-full border border-blue-400/20 bg-blue-400/10 px-2.5 py-1 text-[10px] font-medium text-blue-300">
                        CURRENT
                      </span>
                    )}
                  </div>

                  <p className="mt-1 text-sm text-zinc-300">
                    {item.degree}
                    {item.field_of_study ? ` · ${item.field_of_study}` : ""}
                  </p>

                  {item.description && (
                    <p className="mt-2 max-w-2xl whitespace-pre-wrap text-sm leading-relaxed text-zinc-500">
                      {item.description}
                    </p>
                  )}

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-zinc-500">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays size={13} />
                      {getDuration(item)}
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <button
                    onClick={() => toggleVisibility(item)}
                    title={
                      item.status === "published" ? "Move to draft" : "Publish"
                    }
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  >
                    {item.status === "published" ? (
                      <EyeOff size={16} />
                    ) : (
                      <Eye size={16} />
                    )}
                  </button>

                  <button
                    onClick={() => openEditModal(item)}
                    title="Edit education"
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    onClick={() => handleDelete(item)}
                    title="Delete education"
                    className="rounded-lg border border-red-500/10 p-2 text-zinc-500 transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/75 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) closeModal();
          }}
        >
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#111113] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {editingId ? "Edit Education" : "Add Education"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Enter the details of your academic background.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                  {error}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <FormField label="Institution / School" required>
                  <input
                    required
                    value={form.institution}
                    onChange={(e) => updateField("institution", e.target.value)}
                    placeholder="e.g. Bataan Peninsula State University"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Degree / Qualification" required>
                  <input
                    required
                    value={form.degree}
                    onChange={(e) => updateField("degree", e.target.value)}
                    placeholder="e.g. Bachelor of Science"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Field of Study">
                  <input
                    value={form.field_of_study}
                    onChange={(e) =>
                      updateField("field_of_study", e.target.value)
                    }
                    placeholder="e.g. Information Technology"
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Display Order">
                  <input
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={(e) =>
                      updateField("display_order", e.target.value)
                    }
                    className={inputClass}
                  />
                </FormField>

                <FormField label="Start Date">
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => updateField("start_date", e.target.value)}
                    className={inputClass}
                  />
                </FormField>

                <FormField label="End Date">
                  <input
                    type="date"
                    value={form.end_date}
                    disabled={form.is_current}
                    onChange={(e) => updateField("end_date", e.target.value)}
                    className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-40`}
                  />
                </FormField>
              </div>

              <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4">
                <input
                  type="checkbox"
                  checked={form.is_current}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setForm((previous) => ({
                      ...previous,
                      is_current: checked,
                      end_date: checked ? "" : previous.end_date,
                    }));
                  }}
                  className="h-4 w-4 accent-white"
                />
                <span>
                  <span className="block text-sm font-medium">
                    Currently studying here
                  </span>
                  <span className="mt-1 block text-xs text-zinc-500">
                    Mark this if you are still enrolled.
                  </span>
                </span>
              </label>

              <FormField label="Description">
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  placeholder="Add details about your studies, achievements, or relevant coursework..."
                  className={`${inputClass} resize-y`}
                />
              </FormField>

              <FormField label="Publication Status">
                <select
                  value={form.status}
                  onChange={(e) => updateField("status", e.target.value)}
                  className={inputClass}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </FormField>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={16} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Save Changes"
                    : "Add Education"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30 disabled:opacity-50";

function FormField({ label, required, children }) {
  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium text-zinc-400">
        {label}
        {required && <span className="ml-1 text-red-400">*</span>}
      </label>
      {children}
    </div>
  );
}

function StatCard({ label, value, icon: Icon }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-500">{label}</p>
        <Icon size={18} className="text-zinc-500" />
      </div>
      <p className="mt-3 text-2xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const styles = {
    published: "border-emerald-400/20 bg-emerald-400/10 text-emerald-300",
    draft: "border-amber-400/20 bg-amber-400/10 text-amber-300",
    archived: "border-zinc-400/20 bg-zinc-400/10 text-zinc-400",
  };

  return (
    <span
      className={`rounded-full border px-2.5 py-1 text-[10px] font-medium uppercase ${
        styles[status] || styles.draft
      }`}
    >
      {status || "draft"}
    </span>
  );
}
