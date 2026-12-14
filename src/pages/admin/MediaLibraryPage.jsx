import { useEffect, useMemo, useRef, useState } from "react";
import {
  Upload,
  Search,
  Images,
  FileText,
  Image as ImageIcon,
  Grid2X2,
  List,
  Copy,
  ExternalLink,
  Trash2,
  Pencil,
  X,
  LoaderCircle,
  Check,
  HardDrive,
  File,
  RefreshCw,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const BUCKET = "portfolio-media";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];

function formatBytes(bytes = 0) {
  if (bytes === 0) return "0 Bytes";

  const units = ["Bytes", "KB", "MB", "GB"];
  const index = Math.floor(Math.log(bytes) / Math.log(1024));

  return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 2)} ${
    units[index]
  }`;
}

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function isImage(mimeType) {
  return mimeType?.startsWith("image/");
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

export default function MediaLibraryPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [viewMode, setViewMode] = useState("grid");

  const [selectedAsset, setSelectedAsset] = useState(null);
  const [editingAltText, setEditingAltText] = useState("");
  const [savingAlt, setSavingAlt] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fileInputRef = useRef(null);

  useEffect(() => {
    fetchAssets();
  }, []);

  async function fetchAssets() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("media_assets")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setAssets([]);
    } else {
      setAssets(data || []);
    }

    setLoading(false);
  }

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      const matchesSearch =
        (asset.file_name || "").toLowerCase().includes(search.toLowerCase()) ||
        (asset.alt_text || "").toLowerCase().includes(search.toLowerCase());

      const matchesType =
        typeFilter === "all" ||
        (typeFilter === "images" && isImage(asset.mime_type)) ||
        (typeFilter === "documents" && asset.mime_type === "application/pdf");

      return matchesSearch && matchesType;
    });
  }, [assets, search, typeFilter]);

  const stats = useMemo(() => {
    const images = assets.filter((asset) => isImage(asset.mime_type));
    const documents = assets.filter(
      (asset) => asset.mime_type === "application/pdf"
    );

    return {
      total: assets.length,
      images: images.length,
      documents: documents.length,
      storage: assets.reduce(
        (total, asset) => total + Number(asset.file_size || 0),
        0
      ),
    };
  }, [assets]);

  function showSuccess(message) {
    setSuccess(message);
    window.setTimeout(() => setSuccess(""), 3000);
  }

  async function handleUpload(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    setError("");
    setSuccess("");
    setUploading(true);
    setUploadProgress(0);

    let completed = 0;
    let failed = 0;

    for (const file of files) {
      try {
        if (!ALLOWED_TYPES.includes(file.type)) {
          throw new Error(`${file.name}: Unsupported file type.`);
        }

        if (file.size > MAX_FILE_SIZE) {
          throw new Error(`${file.name}: File exceeds the 10 MB limit.`);
        }

        const safeName = file.name
          .normalize("NFKD")
          .replace(/[^a-zA-Z0-9._-]/g, "-");

        const filePath = `library/${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from(BUCKET)
          .upload(filePath, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw uploadError;

        const { error: recordError } = await supabase
          .from("media_assets")
          .insert({
            file_name: file.name,
            file_path: filePath,
            bucket_name: BUCKET,
            mime_type: file.type,
            file_size: file.size,
            alt_text: "",
          });

        if (recordError) {
          // Roll back the uploaded object if its database record fails.
          await supabase.storage.from(BUCKET).remove([filePath]);
          throw recordError;
        }

        completed++;
      } catch (uploadError) {
        failed++;
        setError(
          (previous) =>
            `${previous ? `${previous}\n` : ""}${uploadError.message}`
        );
      }

      setUploadProgress(
        Math.round(((completed + failed) / files.length) * 100)
      );
    }

    await fetchAssets();
    setUploading(false);

    if (completed > 0) {
      showSuccess(
        `${completed} file${completed === 1 ? "" : "s"} uploaded successfully.`
      );
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  async function copyUrl(asset) {
    const { data } = supabase.storage
      .from(asset.bucket_name)
      .getPublicUrl(asset.file_path);

    try {
      await navigator.clipboard.writeText(data.publicUrl);
      showSuccess("Public URL copied to clipboard.");
    } catch {
      setError("Unable to copy URL. Please copy it manually.");
    }
  }

  function getPublicUrl(asset) {
    const { data } = supabase.storage
      .from(asset.bucket_name)
      .getPublicUrl(asset.file_path);

    return data.publicUrl;
  }

  function openEditModal(asset) {
    setSelectedAsset(asset);
    setEditingAltText(asset.alt_text || "");
    setError("");
  }

  function closeEditModal() {
    if (savingAlt) return;
    setSelectedAsset(null);
    setEditingAltText("");
  }

  async function saveAltText() {
    if (!selectedAsset) return;

    setSavingAlt(true);
    setError("");

    const { error: updateError } = await supabase
      .from("media_assets")
      .update({ alt_text: editingAltText.trim() || null })
      .eq("id", selectedAsset.id);

    if (updateError) {
      setError(updateError.message);
      setSavingAlt(false);
      return;
    }

    setAssets((previous) =>
      previous.map((asset) =>
        asset.id === selectedAsset.id
          ? { ...asset, alt_text: editingAltText.trim() || null }
          : asset
      )
    );

    setSelectedAsset(null);
    setEditingAltText("");
    setSavingAlt(false);
    showSuccess("Alt text updated.");
  }

  async function deleteAsset(asset) {
    const confirmed = window.confirm(
      `Delete "${asset.file_name}" permanently?`
    );

    if (!confirmed) return;

    setError("");

    // Delete the database record only after Storage confirms deletion.
    const { error: storageError } = await supabase.storage
      .from(asset.bucket_name)
      .remove([asset.file_path]);

    if (storageError) {
      setError(storageError.message);
      return;
    }

    const { error: recordError } = await supabase
      .from("media_assets")
      .delete()
      .eq("id", asset.id);

    if (recordError) {
      setError(
        `File was removed from Storage, but its database record could not be deleted: ${recordError.message}`
      );
      await fetchAssets();
      return;
    }

    setAssets((previous) => previous.filter((item) => item.id !== asset.id));

    if (selectedAsset?.id === asset.id) {
      closeEditModal();
    }

    showSuccess("File deleted successfully.");
  }

  function AssetPreview({ asset, large = false }) {
    if (isImage(asset.mime_type)) {
      return (
        <img
          src={getPublicUrl(asset)}
          alt={asset.alt_text || asset.file_name}
          className={`h-full w-full object-cover ${large ? "max-h-80" : ""}`}
        />
      );
    }

    return (
      <div className="flex h-full w-full items-center justify-center">
        <FileText size={large ? 64 : 34} className="text-zinc-500" />
      </div>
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
            Media Library
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage your portfolio images and documents.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={fetchAssets}
            disabled={loading || uploading}
            className="inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
          >
            <Upload size={17} />
            Upload Files
          </button>

          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,application/pdf"
            onChange={handleUpload}
            className="hidden"
          />
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Files"
          value={stats.total}
          icon={Images}
          description="Files in your media library"
        />
        <StatCard
          label="Images"
          value={stats.images}
          icon={ImageIcon}
          description="JPG, PNG, and WEBP"
        />
        <StatCard
          label="Documents"
          value={stats.documents}
          icon={FileText}
          description="PDF documents"
        />
        <StatCard
          label="Total Size"
          value={formatBytes(stats.storage)}
          icon={HardDrive}
          description="Combined file size"
        />
      </div>

      {/* Upload progress */}
      {uploading && (
        <div className="rounded-xl border border-white/10 bg-[#111113] p-4">
          <div className="mb-2 flex justify-between text-sm">
            <span className="text-zinc-300">Uploading files...</span>
            <span className="text-zinc-400">{uploadProgress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-white transition-all"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {/* Notifications */}
      {error && (
        <div className="flex items-start justify-between gap-3 whitespace-pre-line rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")}>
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

      {/* Search and filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-[#111113] p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search files..."
            className="w-full rounded-xl border border-white/10 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={typeFilter}
            onChange={(event) => setTypeFilter(event.target.value)}
            className="flex-1 rounded-xl border border-white/10 bg-[#09090b] px-4 py-2.5 text-sm text-zinc-300 outline-none focus:border-white/30 sm:flex-none"
          >
            <option value="all">All files</option>
            <option value="images">Images</option>
            <option value="documents">Documents</option>
          </select>

          <div className="flex rounded-xl border border-white/10 bg-[#09090b] p-1">
            <button
              onClick={() => setViewMode("grid")}
              title="Grid view"
              className={`rounded-lg p-2 transition ${
                viewMode === "grid"
                  ? "bg-white/10 text-white"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <Grid2X2 size={17} />
            </button>

            <button
              onClick={() => setViewMode("list")}
              title="List view"
              className={`rounded-lg p-2 transition ${
                viewMode === "list"
                  ? "bg-white/10 text-white"
                  : "text-zinc-500 hover:text-white"
              }`}
            >
              <List size={17} />
            </button>
          </div>
        </div>
      </div>

      {/* File collection */}
      <div className="rounded-2xl border border-white/10 bg-[#111113]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="text-sm font-semibold">Your Files</h2>
            <p className="mt-1 text-xs text-zinc-500">
              {filteredAssets.length} file(s) found
            </p>
          </div>
          <Images size={19} className="text-zinc-500" />
        </div>

        {loading ? (
          <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading media library...
          </div>
        ) : filteredAssets.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4">
              <Images size={28} className="text-zinc-500" />
            </div>
            <h3 className="font-medium">Your media library is empty</h3>
            <p className="mt-1 max-w-sm text-sm text-zinc-500">
              Upload images or PDF documents to start building your library.
            </p>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="mt-5 inline-flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2 text-sm text-zinc-300 transition hover:bg-white/5"
            >
              <Upload size={16} />
              Upload Files
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-2 gap-4 p-5 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {filteredAssets.map((asset) => (
              <div
                key={asset.id}
                className="group overflow-hidden rounded-xl border border-white/10 bg-[#09090b] transition hover:border-white/20"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-white/[0.03]">
                  <AssetPreview asset={asset} />

                  <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/60 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => openEditModal(asset)}
                      title="Edit details"
                      className="rounded-lg border border-white/20 bg-black/50 p-2 text-white hover:bg-white/10"
                    >
                      <Pencil size={16} />
                    </button>
                    <button
                      onClick={() => copyUrl(asset)}
                      title="Copy URL"
                      className="rounded-lg border border-white/20 bg-black/50 p-2 text-white hover:bg-white/10"
                    >
                      <Copy size={16} />
                    </button>
                    <a
                      href={getPublicUrl(asset)}
                      target="_blank"
                      rel="noreferrer"
                      title="Open file"
                      className="rounded-lg border border-white/20 bg-black/50 p-2 text-white hover:bg-white/10"
                    >
                      <ExternalLink size={16} />
                    </a>
                  </div>
                </div>

                <div className="p-3">
                  <p className="truncate text-sm font-medium text-zinc-200">
                    {asset.file_name}
                  </p>
                  <div className="mt-1 flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span>{formatBytes(asset.file_size)}</span>
                    <span>{formatDate(asset.created_at)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-white/5">
            {filteredAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex flex-col gap-3 p-4 transition hover:bg-white/[0.02] sm:flex-row sm:items-center"
              >
                <div className="h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-white/[0.03]">
                  <AssetPreview asset={asset} />
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-white">
                    {asset.file_name}
                  </p>
                  <p className="mt-1 text-xs text-zinc-500">
                    {formatBytes(asset.file_size)} ·{" "}
                    {formatDate(asset.created_at)}
                  </p>
                  {asset.alt_text && (
                    <p className="mt-1 truncate text-xs text-zinc-600">
                      Alt: {asset.alt_text}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openEditModal(asset)}
                    title="Edit details"
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => copyUrl(asset)}
                    title="Copy URL"
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                  >
                    <Copy size={16} />
                  </button>
                  <a
                    href={getPublicUrl(asset)}
                    target="_blank"
                    rel="noreferrer"
                    title="Open file"
                    className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                  >
                    <ExternalLink size={16} />
                  </a>
                  <button
                    onClick={() => deleteAsset(asset)}
                    title="Delete file"
                    className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit asset modal */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-white/10 bg-[#111113] shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
              <div>
                <h2 className="font-semibold">File Details</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Edit the information for this file.
                </p>
              </div>
              <button
                onClick={closeEditModal}
                disabled={savingAlt}
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="flex aspect-video items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#09090b]">
                <AssetPreview asset={selectedAsset} large />
              </div>

              <div>
                <p className="text-sm font-medium text-white">
                  {selectedAsset.file_name}
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  {formatBytes(selectedAsset.file_size)} ·{" "}
                  {selectedAsset.mime_type}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Alt Text
                </label>
                <textarea
                  value={editingAltText}
                  onChange={(event) => setEditingAltText(event.target.value)}
                  rows={3}
                  placeholder="Describe this image for accessibility..."
                  className="w-full resize-none rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm text-zinc-300">
                  Public URL
                </label>
                <div className="flex gap-2">
                  <input
                    readOnly
                    value={getPublicUrl(selectedAsset)}
                    className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-xs text-zinc-400 outline-none"
                  />
                  <button
                    onClick={() => copyUrl(selectedAsset)}
                    className="rounded-xl border border-white/10 px-3 text-zinc-300 hover:bg-white/5"
                  >
                    <Copy size={16} />
                  </button>
                </div>
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-between">
                <button
                  onClick={() => deleteAsset(selectedAsset)}
                  disabled={savingAlt}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 size={16} />
                  Delete File
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={closeEditModal}
                    disabled={savingAlt}
                    className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveAltText}
                    disabled={savingAlt}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
                  >
                    {savingAlt && (
                      <LoaderCircle size={15} className="animate-spin" />
                    )}
                    Save Changes
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
