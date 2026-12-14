import { useEffect, useMemo, useRef, useState } from "react";
import {
  Plus,
  Search,
  Award,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Upload,
  Image as ImageIcon,
  FileText,
  LoaderCircle,
  CalendarDays,
  Link as LinkIcon,
  Eye,
  EyeOff,
  Archive,
  Clock,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const EMPTY_FORM = {
  title: "",
  issuing_organization: "",
  issue_date: "",
  expiration_date: "",
  credential_id: "",
  credential_url: "",
  image_url: "",
  status: "draft",
  display_order: 0,
};

const STORAGE_BUCKET = "portfolio-media";

function formatDate(date) {
  if (!date) return "Not specified";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getExpirationState(date) {
  if (!date) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const expiration = new Date(`${date}T00:00:00`);
  const difference = Math.ceil((expiration - today) / (1000 * 60 * 60 * 24));

  if (difference < 0) return "Expired";
  if (difference <= 30) return "Expiring soon";
  return "Valid";
}

function StatusBadge({ status }) {
  const styles = {
    published: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    draft: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    archived: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, description }) {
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

export default function CertificatesPage() {
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState("");
  const [error, setError] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchCertificates();
  }, []);

  async function fetchCertificates() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("certificates")
      .select("*")
      .order("display_order", { ascending: true })
      .order("issue_date", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setCertificates([]);
    } else {
      setCertificates(data || []);
    }

    setLoading(false);
  }

  const filteredCertificates = useMemo(() => {
    return certificates.filter((certificate) => {
      const query = search.toLowerCase();

      const matchesSearch =
        certificate.title?.toLowerCase().includes(query) ||
        certificate.issuing_organization?.toLowerCase().includes(query) ||
        certificate.credential_id?.toLowerCase().includes(query);

      const matchesStatus =
        statusFilter === "all" || certificate.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [certificates, search, statusFilter]);

  const stats = useMemo(() => {
    const published = certificates.filter(
      (item) => item.status === "published"
    ).length;

    const expiring = certificates.filter((item) => {
      if (item.status !== "published" || !item.expiration_date) return false;

      const state = getExpirationState(item.expiration_date);
      return state === "Expiring soon" || state === "Expired";
    }).length;

    return {
      total: certificates.length,
      published,
      expiring,
    };
  }, [certificates]);

  function updateField(field, value) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  function openCreateModal() {
    setEditingId(null);
    setForm({
      ...EMPTY_FORM,
      display_order: certificates.length,
    });
    setSelectedFile(null);
    setFilePreview("");
    setError("");
    setModalOpen(true);
  }

  function openEditModal(certificate) {
    setEditingId(certificate.id);
    setForm({
      ...EMPTY_FORM,
      ...certificate,
      title: certificate.title || "",
      issuing_organization: certificate.issuing_organization || "",
      credential_id: certificate.credential_id || "",
      credential_url: certificate.credential_url || "",
      issue_date: certificate.issue_date || "",
      expiration_date: certificate.expiration_date || "",
    });
    setSelectedFile(null);
    setFilePreview(certificate.image_url || "");
    setError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setSelectedFile(null);
    setFilePreview("");
    setError("");
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;

    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "application/pdf",
    ];

    if (!allowedTypes.includes(file.type)) {
      setError("Please select a JPG, PNG, WEBP, or PDF file.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSelectedFile(file);
    setFilePreview(
      file.type === "application/pdf" ? "" : URL.createObjectURL(file)
    );
  }

  async function uploadCertificateFile() {
    if (!selectedFile) return form.image_url || null;

    const extension = selectedFile.name.split(".").pop();
    const fileName = `${crypto.randomUUID()}.${extension}`;
    const filePath = `certificates/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from(STORAGE_BUCKET)
      .upload(filePath, selectedFile, {
        cacheControl: "3600",
        upsert: false,
        contentType: selectedFile.type,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

 
async function handleSave(event) {
  event.preventDefault();
  setError("");

  const title = (form.title || "").trim();
  const organization = (form.issuing_organization || "").trim();

  if (!title || !organization) {
    setError("Certificate title and issuing organization are required.");
    return;
  }

  if (
    form.issue_date &&
    form.expiration_date &&
    form.expiration_date < form.issue_date
  ) {
    setError("Expiration date cannot be earlier than the issue date.");
    return;
  }

  setSaving(true);

  try {
    const uploadedUrl = await uploadCertificateFile();

    const payload = {
      title,
      issuing_organization: organization,
      issue_date: form.issue_date || null,
      expiration_date: form.expiration_date || null,
      credential_id: (form.credential_id || "").trim() || null,
      credential_url: (form.credential_url || "").trim() || null,
      image_url: uploadedUrl,
      status: form.status || "draft",
      display_order: Number(form.display_order) || 0,
    };

    let result;

    if (editingId) {
      result = await supabase
        .from("certificates")
        .update(payload)
        .eq("id", editingId);
    } else {
      result = await supabase.from("certificates").insert(payload);
    }

    if (result.error) throw result.error;

    await fetchCertificates();
    closeModal();
  } catch (saveError) {
    setError(saveError.message || "Unable to save certificate.");
  } finally {
    setSaving(false);
  }
}


  async function handleDelete(certificate) {
    const confirmed = window.confirm(
      `Delete "${certificate.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("certificates")
      .delete()
      .eq("id", certificate.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setCertificates((previous) =>
      previous.filter((item) => item.id !== certificate.id)
    );
  }

  async function toggleVisibility(certificate) {
    const newStatus =
      certificate.status === "published" ? "draft" : "published";

    const { error: updateError } = await supabase
      .from("certificates")
      .update({ status: newStatus })
      .eq("id", certificate.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setCertificates((previous) =>
      previous.map((item) =>
        item.id === certificate.id ? { ...item, status: newStatus } : item
      )
    );
  }

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Portfolio / Content
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">
            Certificates
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage your certifications, credentials, and achievements.
          </p>
        </div>

        <button
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
        >
          <Plus size={17} />
          Add Certificate
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Certificates"
          value={stats.total}
          icon={Award}
          description="All saved certificates"
        />
        <StatCard
          label="Published"
          value={stats.published}
          icon={Eye}
          description="Visible on your portfolio"
        />
        <StatCard
          label="Expiring / Expired"
          value={stats.expiring}
          icon={Clock}
          description="Published certificates needing attention"
        />
      </div>

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111113] p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search certificates..."
            className="w-full rounded-xl border border-white/10 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-white/10 bg-[#09090b] px-4 py-2.5 text-sm text-zinc-300 outline-none focus:border-white/30"
        >
          <option value="all">All statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {/* Error message */}
      {error && !modalOpen && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Certificate list */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold">All Certificates</h2>
            <p className="mt-1 text-xs text-zinc-500">
              {filteredCertificates.length} certificate(s) found
            </p>
          </div>
          <Award size={19} className="text-zinc-500" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading certificates...
          </div>
        ) : filteredCertificates.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <Award size={28} className="text-zinc-500" />
            </div>
            <h3 className="font-medium">No certificates found</h3>
            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              Add your first certificate or try changing your search filters.
            </p>
            <button
              onClick={openCreateModal}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/5"
            >
              <Plus size={16} />
              Add Certificate
            </button>
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredCertificates.map((certificate) => {
              const expirationState = getExpirationState(
                certificate.expiration_date
              );

              return (
                <div
                  key={certificate.id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-white/[0.02] lg:flex-row lg:items-center"
                >
                  <div className="flex h-16 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
                    {certificate.image_url ? (
                      <img
                        src={certificate.image_url}
                        alt={certificate.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <Award size={25} className="text-zinc-500" />
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-white">
                        {certificate.title}
                      </h3>
                      <StatusBadge status={certificate.status} />
                    </div>

                    <p className="mt-1 text-sm text-zinc-400">
                      {certificate.issuing_organization}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-500">
                      <span className="inline-flex items-center gap-1.5">
                        <CalendarDays size={13} />
                        Issued: {formatDate(certificate.issue_date)}
                      </span>

                      {certificate.expiration_date && (
                        <span
                          className={`inline-flex items-center gap-1.5 ${
                            expirationState === "Expired"
                              ? "text-red-400"
                              : expirationState === "Expiring soon"
                              ? "text-amber-400"
                              : ""
                          }`}
                        >
                          <Clock size={13} />
                          {expirationState}:{" "}
                          {formatDate(certificate.expiration_date)}
                        </span>
                      )}

                      {certificate.credential_id && (
                        <span>ID: {certificate.credential_id}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {certificate.credential_url && (
                      <a
                        href={certificate.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        title="View credential"
                        className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                      >
                        <ExternalLink size={16} />
                      </a>
                    )}

                    <button
                      onClick={() => toggleVisibility(certificate)}
                      title={
                        certificate.status === "published"
                          ? "Move to draft"
                          : "Publish certificate"
                      }
                      className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      {certificate.status === "published" ? (
                        <EyeOff size={16} />
                      ) : (
                        <Eye size={16} />
                      )}
                    </button>

                    <button
                      onClick={() => openEditModal(certificate)}
                      title="Edit certificate"
                      className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(certificate)}
                      title="Delete certificate"
                      className="rounded-lg border border-red-500/20 p-2 text-red-400 transition hover:bg-red-500/10"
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

      {/* Certificate modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#111113] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="text-lg font-semibold">
                  {editingId ? "Edit Certificate" : "Add Certificate"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Fill in the details of your certification.
                </p>
              </div>

              <button
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-zinc-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5 p-6">
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
                  {error}
                </div>
              )}

              {/* Certificate title */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Certificate Title <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  value={form.title}
                  onChange={(event) => updateField("title", event.target.value)}
                  placeholder="e.g. Responsive Web Design"
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>

              {/* Issuer */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Issuing Organization <span className="text-red-400">*</span>
                </label>
                <input
                  required
                  value={form.issuing_organization}
                  onChange={(event) =>
                    updateField("issuing_organization", event.target.value)
                  }
                  placeholder="e.g. freeCodeCamp, Coursera, Google"
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>

              {/* Dates */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Issue Date
                  </label>
                  <input
                    type="date"
                    value={form.issue_date}
                    onChange={(event) =>
                      updateField("issue_date", event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Expiration Date
                  </label>
                  <input
                    type="date"
                    value={form.expiration_date}
                    min={form.issue_date || undefined}
                    onChange={(event) =>
                      updateField("expiration_date", event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>
              </div>

              {/* Credential ID */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Credential ID
                </label>
                <input
                  value={form.credential_id || ""}
                  onChange={(event) =>
                    updateField("credential_id", event.target.value)
                  }
                  placeholder="e.g. ABC123XYZ"
                  className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>

              {/* Credential URL */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Credential URL
                </label>
                <div className="relative">
                  <LinkIcon
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
                  />
                  <input
                    type="url"
                    value={form.credential_url || ""}
                    onChange={(event) =>
                      updateField("credential_url", event.target.value)
                    }
                    placeholder="https://..."
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                  />
                </div>
              </div>

              {/* Certificate file */}
              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Certificate Image / PDF
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="rounded-xl border border-dashed border-white/15 bg-[#09090b] p-4">
                  {filePreview ? (
                    <div className="flex items-center gap-4">
                      <img
                        src={filePreview}
                        alt="Certificate preview"
                        className="h-20 w-28 rounded-lg border border-white/10 object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium text-white">
                          {selectedFile?.name || "Current certificate image"}
                        </p>
                        <p className="mt-1 text-xs text-zinc-500">
                          Image preview
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setFilePreview("");
                          updateField("image_url", "");
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-red-400"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  ) : selectedFile ? (
                    <div className="flex items-center gap-3">
                      <FileText size={24} className="text-zinc-400" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm text-white">
                          {selectedFile.name}
                        </p>
                        <p className="text-xs text-zinc-500">PDF selected</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFile(null);
                          setFilePreview("");
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-red-400"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center py-5 text-center">
                      {form.image_url ? (
                        <FileText size={25} className="mb-2 text-zinc-500" />
                      ) : (
                        <ImageIcon size={25} className="mb-2 text-zinc-500" />
                      )}
                      <p className="text-sm text-zinc-300">
                        {form.image_url
                          ? "An existing file is attached"
                          : "Upload a certificate file"}
                      </p>
                      <p className="mt-1 text-xs text-zinc-500">
                        JPG, PNG, WEBP, or PDF · Max 10 MB
                      </p>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 hover:text-white"
                  >
                    <Upload size={16} />
                    {selectedFile || form.image_url
                      ? "Choose another file"
                      : "Choose file"}
                  </button>
                </div>
              </div>

              {/* Status and order */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField("status", event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm text-zinc-300">
                    Display Order
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={form.display_order}
                    onChange={(event) =>
                      updateField("display_order", event.target.value)
                    }
                    className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none focus:border-white/30"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-white/10 px-5 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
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
                    : "Create Certificate"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
