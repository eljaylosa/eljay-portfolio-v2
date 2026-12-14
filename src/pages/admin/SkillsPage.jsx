import { useEffect, useMemo, useState } from "react";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Save,
  LoaderCircle,
  Eye,
  EyeOff,
  Layers3,
  Code2,
  Sparkles,
  FolderOpen,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const EMPTY_SKILL = {
  name: "",
  category_id: "",
  proficiency: "",
  icon: "",
  display_order: 0,
  is_visible: true,
};

const EMPTY_CATEGORY = {
  name: "",
  display_order: 0,
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111113] px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30";

const labelClass =
  "mb-2 block text-xs font-medium uppercase tracking-wider text-zinc-400";

export default function SkillsPage() {
  const [categories, setCategories] = useState([]);
  const [skills, setSkills] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const [skillModal, setSkillModal] = useState(false);
  const [categoryModal, setCategoryModal] = useState(false);

  const [editingSkill, setEditingSkill] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);

  const [skillForm, setSkillForm] = useState(EMPTY_SKILL);
  const [categoryForm, setCategoryForm] = useState(EMPTY_CATEGORY);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    loadData();
  }, []);

  async function loadData() {
    setLoading(true);
    setError("");

    const [categoryResult, skillResult] = await Promise.all([
      supabase
        .from("skill_categories")
        .select("*")
        .order("display_order", { ascending: true })
        .order("name", { ascending: true }),

      supabase
        .from("skills")
        .select("*, category:skill_categories(id, name)")
        .order("display_order", { ascending: true })
        .order("name", { ascending: true }),
    ]);

    if (categoryResult.error || skillResult.error) {
      setError(
        categoryResult.error?.message ||
          skillResult.error?.message ||
          "Unable to load skills."
      );
    } else {
      setCategories(categoryResult.data || []);
      setSkills(skillResult.data || []);
    }

    setLoading(false);
  }

  const visibleCount = skills.filter((skill) => skill.is_visible).length;
  const hiddenCount = skills.length - visibleCount;

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const matchesSearch =
        skill.name.toLowerCase().includes(search.toLowerCase()) ||
        (skill.category?.name || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "visible" && skill.is_visible) ||
        (filter === "hidden" && !skill.is_visible);

      const matchesCategory =
        selectedCategory === "all" || skill.category_id === selectedCategory;

      return matchesSearch && matchesFilter && matchesCategory;
    });
  }, [skills, search, filter, selectedCategory]);

  function showNotice(message) {
    setNotice(message);
    setError("");
  }

  function openCreateSkill() {
    setEditingSkill(null);
    setSkillForm({
      ...EMPTY_SKILL,
      display_order: skills.length,
      category_id: selectedCategory === "all" ? "" : selectedCategory,
    });
    setError("");
    setSkillModal(true);
  }

  function openEditSkill(skill) {
    setEditingSkill(skill);
    setSkillForm({
      name: skill.name || "",
      category_id: skill.category_id || "",
      proficiency: skill.proficiency ?? "",
      icon: skill.icon || "",
      display_order: skill.display_order ?? 0,
      is_visible: skill.is_visible,
    });
    setError("");
    setSkillModal(true);
  }

  async function saveSkill(event) {
    event.preventDefault();

    if (!skillForm.name.trim()) {
      setError("Skill name is required.");
      return;
    }

    const proficiency =
      skillForm.proficiency === "" ? null : Number(skillForm.proficiency);

    if (
      proficiency !== null &&
      (!Number.isInteger(proficiency) || proficiency < 0 || proficiency > 100)
    ) {
      setError("Proficiency must be a whole number from 0 to 100.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      name: skillForm.name.trim(),
      category_id: skillForm.category_id || null,
      proficiency,
      icon: skillForm.icon.trim() || null,
      display_order: Number(skillForm.display_order) || 0,
      is_visible: skillForm.is_visible,
    };

    let result;

    if (editingSkill) {
      result = await supabase
        .from("skills")
        .update(payload)
        .eq("id", editingSkill.id);
    } else {
      result = await supabase.from("skills").insert(payload);
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setSkillModal(false);
    setEditingSkill(null);
    setSkillForm(EMPTY_SKILL);
    setSaving(false);

    showNotice(
      editingSkill ? "Skill updated successfully." : "Skill added successfully."
    );

    await loadData();
  }

  async function deleteSkill(skill) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${skill.name}"?`
    );

    if (!confirmed) return;

    const { error: deleteError } = await supabase
      .from("skills")
      .delete()
      .eq("id", skill.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    showNotice("Skill deleted successfully.");
    await loadData();
  }

  async function toggleVisibility(skill) {
    const { error: updateError } = await supabase
      .from("skills")
      .update({ is_visible: !skill.is_visible })
      .eq("id", skill.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    showNotice(
      skill.is_visible
        ? "Skill hidden from public display."
        : "Skill is now visible."
    );

    await loadData();
  }

  function openCreateCategory() {
    setEditingCategory(null);
    setCategoryForm({
      ...EMPTY_CATEGORY,
      display_order: categories.length,
    });
    setError("");
    setCategoryModal(true);
  }

  function openEditCategory(category) {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      display_order: category.display_order ?? 0,
    });
    setError("");
    setCategoryModal(true);
  }

  async function saveCategory(event) {
    event.preventDefault();

    if (!categoryForm.name.trim()) {
      setError("Category name is required.");
      return;
    }

    setSaving(true);
    setError("");

    const payload = {
      name: categoryForm.name.trim(),
      display_order: Number(categoryForm.display_order) || 0,
    };

    let result;

    if (editingCategory) {
      result = await supabase
        .from("skill_categories")
        .update(payload)
        .eq("id", editingCategory.id);
    } else {
      result = await supabase.from("skill_categories").insert(payload);
    }

    if (result.error) {
      setError(result.error.message);
      setSaving(false);
      return;
    }

    setCategoryModal(false);
    setEditingCategory(null);
    setSaving(false);

    showNotice(
      editingCategory
        ? "Category updated successfully."
        : "Category created successfully."
    );

    await loadData();
  }

  async function deleteCategory(category) {
    const skillCount = skills.filter(
      (skill) => skill.category_id === category.id
    ).length;

    const message =
      skillCount > 0
        ? `Delete "${category.name}"? Its ${skillCount} skill(s) will remain but become uncategorized.`
        : `Delete "${category.name}"?`;

    if (!window.confirm(message)) return;

    const { error: deleteError } = await supabase
      .from("skill_categories")
      .delete()
      .eq("id", category.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    if (selectedCategory === category.id) {
      setSelectedCategory("all");
    }

    showNotice("Category deleted successfully.");
    await loadData();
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
            Skills
          </h1>
          <p className="mt-2 text-sm text-zinc-500">
            Manage your technical skills and organize them into categories.
          </p>
        </div>

        <button
          onClick={openCreateSkill}
          className="flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black transition hover:bg-zinc-200"
        >
          <Plus size={17} />
          Add skill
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

      {error && !skillModal && !categoryModal && (
        <div className="flex items-center gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Total skills</p>
            <Code2 size={19} className="text-zinc-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">
            {skills.length}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Visible skills</p>
            <Eye size={19} className="text-emerald-400" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">
            {visibleCount}
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e0e10] p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-zinc-500">Categories</p>
            <Layers3 size={19} className="text-zinc-500" />
          </div>
          <p className="mt-4 text-3xl font-semibold text-white">
            {categories.length}
          </p>
        </div>
      </div>

      {/* Category management */}
      <section className="rounded-2xl border border-white/10 bg-[#0e0e10] p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-medium text-white">Skill categories</h2>
            <p className="mt-1 text-sm text-zinc-500">
              Organize your skills into groups.
            </p>
          </div>

          <button
            onClick={openCreateCategory}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-xs text-white transition hover:bg-white/5"
          >
            <Plus size={15} />
            Add category
          </button>
        </div>

        {categories.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/10 py-8 text-center">
            <FolderOpen className="mx-auto mb-3 text-zinc-600" size={25} />
            <p className="text-sm text-zinc-400">No categories created yet.</p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category) => {
              const count = skills.filter(
                (skill) => skill.category_id === category.id
              ).length;

              return (
                <div
                  key={category.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#111113] p-4"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Layers3 size={15} className="shrink-0 text-zinc-500" />
                      <p className="truncate text-sm font-medium text-white">
                        {category.name}
                      </p>
                    </div>
                    <p className="mt-2 text-xs text-zinc-600">
                      {count} {count === 1 ? "skill" : "skills"} · Order{" "}
                      {category.display_order}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      onClick={() => openEditCategory(category)}
                      title="Edit category"
                      className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      onClick={() => deleteCategory(category)}
                      title="Delete category"
                      className="rounded-lg p-2 text-zinc-500 hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Skills list */}
      <section className="space-y-5">
        <div>
          <h2 className="font-medium text-white">All skills</h2>
          <p className="mt-1 text-sm text-zinc-500">
            Manage individual skills and their visibility.
          </p>
        </div>

        {/* Search and filters */}
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-600"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search skills or categories..."
              className={`${inputClass} pl-11`}
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
            className={`${inputClass} lg:w-56`}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
            className={`${inputClass} lg:w-44`}
          >
            <option value="all">All skills</option>
            <option value="visible">Visible</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>

        <div className="space-y-3">
          {filteredSkills.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/10 py-16 text-center">
              <Sparkles size={28} className="mx-auto mb-3 text-zinc-600" />
              <p className="text-sm text-zinc-400">No skills found.</p>
              <p className="mt-1 text-xs text-zinc-600">
                Add a skill or adjust your search filters.
              </p>
            </div>
          ) : (
            filteredSkills.map((skill) => (
              <div
                key={skill.id}
                className="flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#0e0e10] p-5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#18181b] text-zinc-300">
                    <Code2 size={21} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-medium text-white">{skill.name}</h3>

                      {!skill.is_visible && (
                        <span className="rounded-full border border-zinc-700 px-2 py-0.5 text-[10px] text-zinc-500">
                          Hidden
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-zinc-500">
                      {skill.category?.name || "Uncategorized"}
                      {skill.icon ? ` · ${skill.icon}` : ""}
                    </p>

                    {skill.proficiency !== null &&
                      skill.proficiency !== undefined && (
                        <div className="mt-3 flex items-center gap-3">
                          <div className="h-1.5 max-w-40 flex-1 overflow-hidden rounded-full bg-white/10">
                            <div
                              className="h-full rounded-full bg-zinc-300"
                              style={{
                                width: `${skill.proficiency}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs tabular-nums text-zinc-500">
                            {skill.proficiency}%
                          </span>
                        </div>
                      )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-white/5 pt-3 sm:border-0 sm:pt-0">
                  <span className="text-xs text-zinc-600">
                    Order {skill.display_order}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => toggleVisibility(skill)}
                      title={skill.is_visible ? "Hide skill" : "Show skill"}
                      className="rounded-lg p-2.5 text-zinc-500 transition hover:bg-white/5 hover:text-white"
                    >
                      {skill.is_visible ? (
                        <Eye size={16} />
                      ) : (
                        <EyeOff size={16} />
                      )}
                    </button>

                    <button
                      onClick={() => openEditSkill(skill)}
                      title="Edit skill"
                      className="rounded-lg p-2.5 text-zinc-500 transition hover:bg-white/5 hover:text-white"
                    >
                      <Pencil size={16} />
                    </button>

                    <button
                      onClick={() => deleteSkill(skill)}
                      title="Delete skill"
                      className="rounded-lg p-2.5 text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        <p className="text-xs text-zinc-600">
          Showing {filteredSkills.length} of {skills.length} skills ·{" "}
          {hiddenCount} hidden
        </p>
      </section>

      {/* Skill modal */}
      {skillModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveSkill}
            className="my-auto w-full max-w-xl space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {editingSkill ? "Edit skill" : "Add skill"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Enter the skill information below.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSkillModal(false)}
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div>
              <label className={labelClass}>Skill name *</label>
              <input
                required
                autoFocus
                className={inputClass}
                value={skillForm.name}
                onChange={(event) =>
                  setSkillForm({
                    ...skillForm,
                    name: event.target.value,
                  })
                }
                placeholder="e.g. JavaScript"
              />
            </div>

            <div>
              <label className={labelClass}>Category</label>
              <select
                className={inputClass}
                value={skillForm.category_id}
                onChange={(event) =>
                  setSkillForm({
                    ...skillForm,
                    category_id: event.target.value,
                  })
                }
              >
                <option value="">Uncategorized</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div>
                <label className={labelClass}>Proficiency (0–100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="1"
                  className={inputClass}
                  value={skillForm.proficiency}
                  onChange={(event) =>
                    setSkillForm({
                      ...skillForm,
                      proficiency: event.target.value,
                    })
                  }
                  placeholder="Optional"
                />
              </div>

              <div>
                <label className={labelClass}>Icon name</label>
                <input
                  className={inputClass}
                  value={skillForm.icon}
                  onChange={(event) =>
                    setSkillForm({
                      ...skillForm,
                      icon: event.target.value,
                    })
                  }
                  placeholder="e.g. code-2"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Display order</label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={skillForm.display_order}
                onChange={(event) =>
                  setSkillForm({
                    ...skillForm,
                    display_order: event.target.value,
                  })
                }
              />
              <p className="mt-2 text-xs text-zinc-600">
                Lower numbers appear first when displaying skills.
              </p>
            </div>

            <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-white/10 bg-[#111113] p-4">
              <input
                type="checkbox"
                checked={skillForm.is_visible}
                onChange={(event) =>
                  setSkillForm({
                    ...skillForm,
                    is_visible: event.target.checked,
                  })
                }
                className="h-4 w-4 accent-white"
              />
              <div>
                <p className="text-sm text-white">Visible on portfolio</p>
                <p className="mt-1 text-xs text-zinc-500">
                  Allow this skill to appear publicly.
                </p>
              </div>
            </label>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => setSkillModal(false)}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-400 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black hover:bg-zinc-200 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                {editingSkill ? "Save changes" : "Create skill"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Category modal */}
      {categoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm">
          <form
            onSubmit={saveCategory}
            className="my-auto w-full max-w-md space-y-5 rounded-2xl border border-white/10 bg-[#0e0e10] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">
                  {editingCategory ? "Edit category" : "New category"}
                </h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Organize your portfolio skills.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setCategoryModal(false)}
                className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-3 text-sm text-red-400">
                {error}
              </div>
            )}

            <div>
              <label className={labelClass}>Category name *</label>
              <input
                required
                autoFocus
                className={inputClass}
                value={categoryForm.name}
                onChange={(event) =>
                  setCategoryForm({
                    ...categoryForm,
                    name: event.target.value,
                  })
                }
                placeholder="e.g. Frontend Development"
              />
            </div>

            <div>
              <label className={labelClass}>Display order</label>
              <input
                type="number"
                min="0"
                className={inputClass}
                value={categoryForm.display_order}
                onChange={(event) =>
                  setCategoryForm({
                    ...categoryForm,
                    display_order: event.target.value,
                  })
                }
              />
            </div>

            <div className="flex justify-end gap-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => setCategoryModal(false)}
                className="rounded-xl border border-white/10 px-4 py-3 text-sm text-zinc-400 hover:bg-white/5"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={saving}
                className="flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black hover:bg-zinc-200 disabled:opacity-50"
              >
                {saving ? (
                  <LoaderCircle size={16} className="animate-spin" />
                ) : (
                  <Save size={16} />
                )}
                Save category
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
