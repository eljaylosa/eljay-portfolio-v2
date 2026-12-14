import { useEffect, useState } from "react";
import { supabase } from "../../services/supabase";
import {
  Plus,
  Search,
  FolderKanban,
  Pencil,
  Trash2,
  ExternalLink,
  X,
  Upload,
  Image as ImageIcon,
  LoaderCircle,
  Star,
} from "lucide-react";

const EMPTY_FORM = {
  title: "",
  slug: "",
  short_description: "",
  description: "",
  category: "",
  role: "",
  live_url: "",
  repository_url: "",
  technologies: "",
  is_featured: false,
  status: "draft",
};

const STATUSES = ["all", "draft", "published", "archived"];

function createSlug(value) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

function StatusBadge({ status }) {
  const styles = {
    published: "bg-emerald-400/10 text-emerald-400 border-emerald-400/20",
    draft: "bg-amber-400/10 text-amber-400 border-amber-400/20",
    archived: "bg-zinc-400/10 text-zinc-400 border-zinc-400/20",
  };

  return (
    <span
      className={`inline-flex rounded-full border px-2.5 py-1 text-[10px] font-medium capitalize ${
        styles[status] || styles.draft
      }`}
    >
      {status}
    </span>
  );
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  useEffect(() => {
    console.log("PROJECT FORM STATE:", form);
  }, [form]);
  const [thumbnail, setThumbnail] = useState(null);
  const [thumbnailPreview, setThumbnailPreview] = useState("");
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadProjects();
  }, []);

  async function loadProjects() {
    setLoading(true);

    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Failed to load projects:", error);
      setNotice(`Unable to load projects: ${error.message}`);
    } else {
      setProjects(data || []);
    }

    setLoading(false);
  }

  function openCreateModal() {
    setEditingProject(null);
    setForm(EMPTY_FORM);
    setThumbnail(null);
    setThumbnailPreview("");
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(project) {
    setEditingProject(project);
    setForm({
      title: project.title || "",
      slug: project.slug || "",
      short_description: project.short_description || "",
      description: project.description || "",
      category: project.category || "",
      role: project.role || "",
      live_url: project.live_url || "",
      repository_url: project.repository_url || "",
      technologies: Array.isArray(project.technologies)
        ? project.technologies.join(", ")
        : "",
      is_featured: project.is_featured || false,
      status: project.status || "draft",
    });
    setThumbnail(null);
    setThumbnailPreview(project.thumbnail_url || "");
    setFormError("");
    setModalOpen(true);
  }

  function closeModal() {
    if (saving) return;

    setModalOpen(false);
    setEditingProject(null);
    setThumbnail(null);
    setThumbnailPreview("");
    setFormError("");
  }

  function updateField(field, value) {
    setForm((current) => {
      const next = { ...current, [field]: value };

      if (field === "title" && !editingProject) {
        next.slug = createSlug(value);
      }

      return next;
    });
  }

  function handleThumbnailChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select an image file.");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setFormError("Image must be 10 MB or smaller.");
      return;
    }

    setThumbnail(file);
    setThumbnailPreview(URL.createObjectURL(file));
    setFormError("");
  }

  async function uploadThumbnail() {
    if (!thumbnail) return editingProject?.thumbnail_url || null;

    const extension = thumbnail.name.split(".").pop()?.toLowerCase() || "jpg";
    const filePath = `projects/${crypto.randomUUID()}.${extension}`;

    const { error: uploadError } = await supabase.storage
      .from("portfolio-media")
      .upload(filePath, thumbnail, {
        cacheControl: "3600",
        upsert: false,
        contentType: thumbnail.type,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("portfolio-media")
      .getPublicUrl(filePath);

    return data.publicUrl;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");
    setNotice("");

    if (!form.title.trim()) {
      setFormError("Project title is required.");
      return;
    }

    if (!form.slug.trim()) {
      setFormError("Project slug is required.");
      return;
    }

    setSaving(true);

    try {
      const thumbnailUrl = await uploadThumbnail();

      const wasPublished = editingProject?.status === "published";

      const payload = {
        title: form.title.trim(),
        slug: createSlug(form.slug),
        short_description: form.short_description.trim(),
        description: form.description.trim() || null,
        thumbnail_url: thumbnailUrl,
        category: form.category.trim() || null,
        role: form.role.trim() || null,
        live_url: form.live_url.trim() || null,
        repository_url: form.repository_url.trim() || null,
        technologies: form.technologies
          .split(",")
          .map((item) => item.trim())
          .filter(Boolean),
        is_featured: form.is_featured,
        status: form.status,
        ...(form.status === "published" && !wasPublished
          ? { published_at: new Date().toISOString() }
          : {}),
      };

      let result;

      if (editingProject) {
        result = await supabase
          .from("projects")
          .update(payload)
          .eq("id", editingProject.id);
      } else {
        result = await supabase.from("projects").insert(payload);
      }

      if (result.error) throw result.error;

      setNotice(
        editingProject
          ? "Project updated successfully."
          : "Project created successfully."
      );

      closeModal();
      await loadProjects();
    } catch (error) {
      console.error("Project save failed:", error);
      setFormError(error.message || "Unable to save this project.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(project) {
    const confirmed = window.confirm(
      `Delete "${project.title}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    const { error } = await supabase
      .from("projects")
      .delete()
      .eq("id", project.id);

    if (error) {
      setNotice(`Unable to delete project: ${error.message}`);
      return;
    }

    setProjects((current) => current.filter((item) => item.id !== project.id));

    setNotice("Project deleted successfully.");
  }

  const filteredProjects = projects.filter((project) => {
    const matchesSearch =
      project.title?.toLowerCase().includes(search.toLowerCase()) ||
      project.category?.toLowerCase().includes(search.toLowerCase()) ||
      project.slug?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      activeFilter === "all" || project.status === activeFilter;

    return matchesSearch && matchesStatus;
  });

  const counts = {
    all: projects.length,
    draft: projects.filter((item) => item.status === "draft").length,
    published: projects.filter((item) => item.status === "published").length,
    archived: projects.filter((item) => item.status === "archived").length,
  };

  return (
    <div className="space-y-7">
      {/* Page heading */}
      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-600">
            Portfolio / Content
          </p>
          <h1 className="text-3xl font-semibold tracking-tight">Projects</h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your work, case studies, and featured projects.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-semibold text-black transition hover:bg-zinc-200"
        >
          <Plus size={15} />
          Add project
        </button>
      </section>

      {/* Notice */}
      {notice && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-white/[0.03] px-4 py-3 text-xs text-zinc-300">
          <span>{notice}</span>
          <button
            type="button"
            onClick={() => setNotice("")}
            className="text-zinc-500 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>
      )}

      {/* Status filters */}
      <section className="flex flex-wrap gap-2">
        {STATUSES.map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setActiveFilter(status)}
            className={`rounded-lg border px-3 py-2 text-xs capitalize transition ${
              activeFilter === status
                ? "border-white bg-white text-black"
                : "border-white/[0.08] text-zinc-500 hover:border-white/20 hover:text-white"
            }`}
          >
            {status}
            <span className="ml-2 opacity-60">{counts[status]}</span>
          </button>
        ))}
      </section>

      {/* Search and count */}
      <section className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search projects..."
            className="w-full rounded-lg border border-white/[0.08] bg-[#0c0c0f] py-3 pl-10 pr-4 text-xs text-white outline-none transition placeholder:text-zinc-700 focus:border-white/30"
          />
        </div>

        <p className="text-xs text-zinc-600">
          Showing {filteredProjects.length} of {projects.length} projects
        </p>
      </section>

      {/* Projects table */}
      <section className="overflow-hidden rounded-xl border border-white/[0.07] bg-[#0c0c0f]">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-xs text-zinc-500">
            <LoaderCircle size={17} className="animate-spin" />
            Loading projects...
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-white/[0.07] bg-white/[0.03] text-zinc-500">
              <FolderKanban size={21} />
            </div>
            <h3 className="text-sm font-medium">
              {search || activeFilter !== "all"
                ? "No matching projects"
                : "Your project collection is empty"}
            </h3>
            <p className="mt-2 max-w-sm text-xs leading-5 text-zinc-600">
              {search || activeFilter !== "all"
                ? "Try changing your search or filter."
                : "Add your first project to start building your portfolio collection."}
            </p>

            {!search && activeFilter === "all" && (
              <button
                type="button"
                onClick={openCreateModal}
                className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-black hover:bg-zinc-200"
              >
                <Plus size={14} />
                Create your first project
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] uppercase tracking-wider text-zinc-600">
                  <th className="px-5 py-4 font-medium">Project</th>
                  <th className="px-5 py-4 font-medium">Category</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Featured</th>
                  <th className="px-5 py-4 text-right font-medium">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredProjects.map((project) => (
                  <tr
                    key={project.id}
                    className="border-b border-white/[0.05] last:border-0 transition hover:bg-white/[0.02]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-white/[0.07] bg-white/[0.03]">
                          {project.thumbnail_url ? (
                            <img
                              src={project.thumbnail_url}
                              alt={project.title}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <ImageIcon size={18} className="text-zinc-700" />
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[280px] truncate text-xs font-medium text-zinc-200">
                            {project.title}
                          </p>
                          <p className="mt-1 max-w-[280px] truncate text-[10px] text-zinc-600">
                            /{project.slug}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-xs text-zinc-500">
                      {project.category || "—"}
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={project.status} />
                    </td>

                    <td className="px-5 py-4">
                      {project.is_featured ? (
                        <span className="inline-flex items-center gap-1.5 text-[10px] text-amber-400">
                          <Star size={13} fill="currentColor" />
                          Featured
                        </span>
                      ) : (
                        <span className="text-[10px] text-zinc-700">No</span>
                      )}
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center justify-end gap-1">
                        {project.live_url && (
                          <a
                            href={project.live_url}
                            target="_blank"
                            rel="noreferrer"
                            title="Open live project"
                            className="rounded-lg p-2 text-zinc-600 hover:bg-white/5 hover:text-white"
                          >
                            <ExternalLink size={15} />
                          </a>
                        )}

                        <button
                          type="button"
                          onClick={() => openEditModal(project)}
                          title="Edit project"
                          className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(project)}
                          title="Delete project"
                          className="rounded-lg p-2 text-zinc-600 hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Create / Edit modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm sm:items-center">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-[#101014] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-6 py-5">
              <div>
                <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                  Portfolio management
                </p>
                <h2 className="mt-1 text-lg font-semibold">
                  {editingProject ? "Edit project" : "Create project"}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeModal}
                disabled={saving}
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5 p-6">
              {formError && (
                <div className="rounded-lg border border-red-500/20 bg-red-500/5 px-4 py-3 text-xs text-red-400">
                  {formError}
                </div>
              )}

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs text-zinc-400">
                    Project title *
                  </label>
                  <input
                    value={form.title}
                    onChange={(event) =>
                      updateField("title", event.target.value)
                    }
                    required
                    placeholder="e.g. The Haunted Web"
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-white/30"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs text-zinc-400">
                    URL slug *
                  </label>
                  <input
                    value={form.slug}
                    onChange={(event) =>
                      updateField("slug", event.target.value)
                    }
                    required
                    placeholder="the-haunted-web"
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  />
                  <p className="mt-2 text-[10px] text-zinc-600">
                    Used for your public project URL.
                  </p>
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs text-zinc-400">
                    Short description
                  </label>
                  <textarea
                    value={form.short_description}
                    onChange={(event) =>
                      updateField("short_description", event.target.value)
                    }
                    rows={2}
                    placeholder="A short introduction to this project..."
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-white/30"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs text-zinc-400">
                    Full description
                  </label>
                  <textarea
                    value={form.description}
                    onChange={(event) =>
                      updateField("description", event.target.value)
                    }
                    rows={5}
                    placeholder="Describe the project, its purpose, features, and development process..."
                    className="w-full resize-y rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-sm outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-zinc-400">
                    Category
                  </label>
                  <input
                    value={form.category}
                    onChange={(event) =>
                      updateField("category", event.target.value)
                    }
                    placeholder="Web Development"
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-zinc-400">
                    Your role
                  </label>
                  <input
                    value={form.role}
                    onChange={(event) =>
                      updateField("role", event.target.value)
                    }
                    placeholder="Frontend Developer"
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs text-zinc-400">
                    Technologies
                  </label>
                  <input
                    value={form.technologies}
                    onChange={(event) =>
                      updateField("technologies", event.target.value)
                    }
                    placeholder="React, Tailwind CSS, Supabase"
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  />
                  <p className="mt-2 text-[10px] text-zinc-600">
                    Separate technologies with commas.
                  </p>
                </div>

                <div>
                  <label className="mb-2 block text-xs text-zinc-400">
                    Live project URL
                  </label>
                  <input
                    type="url"
                    value={form.live_url}
                    onChange={(event) =>
                      updateField("live_url", event.target.value)
                    }
                    placeholder="https://example.com"
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-xs text-zinc-400">
                    Repository URL
                  </label>
                  <input
                    type="url"
                    value={form.repository_url}
                    onChange={(event) =>
                      updateField("repository_url", event.target.value)
                    }
                    placeholder="https://github.com/..."
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-2 block text-xs text-zinc-400">
                    Project thumbnail
                  </label>

                  <label className="group flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed border-white/15 bg-[#09090b] transition hover:border-white/30">
                    {thumbnailPreview ? (
                      <div className="relative w-full">
                        <img
                          src={thumbnailPreview}
                          alt="Project thumbnail preview"
                          className="max-h-56 w-full object-cover"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition group-hover:opacity-100">
                          <span className="flex items-center gap-2 text-xs text-white">
                            <Upload size={15} />
                            Change image
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="py-10 text-center">
                        <Upload
                          size={22}
                          className="mx-auto mb-3 text-zinc-600"
                        />
                        <p className="text-xs text-zinc-400">
                          Click to upload an image
                        </p>
                        <p className="mt-2 text-[10px] text-zinc-600">
                          JPG, PNG, or WebP · Maximum 10 MB
                        </p>
                      </div>
                    )}

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={handleThumbnailChange}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <label className="mb-2 block text-xs text-zinc-400">
                    Publishing status
                  </label>
                  <select
                    value={form.status}
                    onChange={(event) =>
                      updateField("status", event.target.value)
                    }
                    className="w-full rounded-lg border border-white/10 bg-[#09090b] px-4 py-3 text-xs outline-none focus:border-white/30"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>

                <div className="flex items-center sm:pt-7">
                  <label className="flex cursor-pointer items-center gap-3 text-xs text-zinc-400">
                    <input
                      type="checkbox"
                      checked={form.is_featured}
                      onChange={(event) =>
                        updateField("is_featured", event.target.checked)
                      }
                      className="h-4 w-4 accent-white"
                    />
                    Feature this project
                  </label>
                </div>
              </div>

              <div className="flex flex-col-reverse justify-end gap-2 border-t border-white/[0.07] pt-5 sm:flex-row">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-lg border border-white/10 px-5 py-3 text-xs text-zinc-400 hover:bg-white/5 hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-white px-5 py-3 text-xs font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
                >
                  {saving && (
                    <LoaderCircle size={14} className="animate-spin" />
                  )}
                  {saving
                    ? "Saving..."
                    : editingProject
                    ? "Save changes"
                    : "Create project"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
