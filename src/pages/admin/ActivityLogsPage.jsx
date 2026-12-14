import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Search,
  RefreshCw,
  LoaderCircle,
  Clock,
  FileText,
  User,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  FolderKanban,
  Settings,
  Plus,
  Pencil,
  Trash2,
  LogIn,
  LogOut,
  Filter,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const PAGE_SIZE = 10;

const ACTION_FILTERS = [
  { label: "All Actions", value: "all" },
  { label: "Create", value: "create" },
  { label: "Update", value: "update" },
  { label: "Delete", value: "delete" },
  { label: "Login", value: "login" },
  { label: "Logout", value: "logout" },
];

const ENTITY_FILTERS = [
  { label: "All Sections", value: "all" },
  { label: "Projects", value: "projects" },
  { label: "Profile", value: "profile" },
  { label: "Skills", value: "skills" },
  { label: "Experience", value: "experiences" },
  { label: "Education", value: "education" },
  { label: "Certificates", value: "certificates" },
  { label: "Media", value: "media" },
  { label: "Messages", value: "messages" },
  { label: "Settings", value: "settings" },
];

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

function getActionStyle(action) {
  const value = (action || "").toLowerCase();

  if (value.includes("create") || value.includes("insert")) {
    return {
      color: "text-emerald-400",
      background: "bg-emerald-500/10",
      icon: Plus,
    };
  }

  if (value.includes("update") || value.includes("edit")) {
    return {
      color: "text-blue-400",
      background: "bg-blue-500/10",
      icon: Pencil,
    };
  }

  if (value.includes("delete") || value.includes("remove")) {
    return {
      color: "text-red-400",
      background: "bg-red-500/10",
      icon: Trash2,
    };
  }

  if (value.includes("login")) {
    return {
      color: "text-violet-400",
      background: "bg-violet-500/10",
      icon: LogIn,
    };
  }

  if (value.includes("logout")) {
    return {
      color: "text-amber-400",
      background: "bg-amber-500/10",
      icon: LogOut,
    };
  }

  return {
    color: "text-zinc-400",
    background: "bg-zinc-500/10",
    icon: Activity,
  };
}

function formatAction(action) {
  if (!action) return "Unknown action";

  return action
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function formatEntity(entity) {
  if (!entity) return "General";

  return entity
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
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

function ActionBadge({ action }) {
  const style = getActionStyle(action);
  const Icon = style.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${style.color} ${style.background}`}
    >
      <Icon size={12} />
      {formatAction(action)}
    </span>
  );
}

function DetailsValue({ value }) {
  if (value === null || value === undefined) {
    return <span className="text-zinc-600">None</span>;
  }

  if (typeof value === "object") {
    return (
      <pre className="overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-white/10 bg-[#09090b] p-3 text-xs leading-relaxed text-zinc-300">
        {JSON.stringify(value, null, 2)}
      </pre>
    );
  }

  return <span className="break-words text-zinc-300">{String(value)}</span>;
}

export default function ActivityLogsPage() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [actionFilter, setActionFilter] = useState("all");
  const [entityFilter, setEntityFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLog, setSelectedLog] = useState(null);

  useEffect(() => {
    fetchLogs();
  }, []);

  async function fetchLogs() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("activity_logs")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setLogs([]);
    } else {
      setLogs(data || []);
    }

    setLoading(false);
  }

  const stats = useMemo(() => {
    const today = new Date();
    const startOfToday = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate()
    );

    return {
      total: logs.length,
      today: logs.filter(
        (log) => log.created_at && new Date(log.created_at) >= startOfToday
      ).length,
      creates: logs.filter((log) =>
        ["create", "insert"].some((word) =>
          (log.action || "").toLowerCase().includes(word)
        )
      ).length,
      updates: logs.filter((log) =>
        ["update", "edit"].some((word) =>
          (log.action || "").toLowerCase().includes(word)
        )
      ).length,
    };
  }, [logs]);

  const filteredLogs = useMemo(() => {
    const query = search.toLowerCase().trim();

    return logs.filter((log) => {
      const matchesSearch =
        !query ||
        (log.action || "").toLowerCase().includes(query) ||
        (log.entity_type || "").toLowerCase().includes(query) ||
        (log.entity_id || "").toLowerCase().includes(query) ||
        JSON.stringify(log.details || {})
          .toLowerCase()
          .includes(query) ||
        (log.admin_user_id || "").toLowerCase().includes(query);

      const matchesAction =
        actionFilter === "all" ||
        (log.action || "").toLowerCase().includes(actionFilter);

      const matchesEntity =
        entityFilter === "all" ||
        (log.entity_type || "").toLowerCase() === entityFilter;

      return matchesSearch && matchesAction && matchesEntity;
    });
  }, [logs, search, actionFilter, entityFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredLogs.length / PAGE_SIZE));

  const paginatedLogs = filteredLogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [search, actionFilter, entityFilter]);

  function clearFilters() {
    setSearch("");
    setActionFilter("all");
    setEntityFilter("all");
    setCurrentPage(1);
  }

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Workspace / System
          </p>

          <h1 className="text-2xl font-semibold tracking-tight">
            Activity Logs
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Track administrative activities and changes in your workspace.
          </p>
        </div>

        <button
          onClick={fetchLogs}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh Logs
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Activities"
          value={stats.total}
          icon={Activity}
          description="Recorded workspace activities"
        />

        <StatCard
          label="Today's Activities"
          value={stats.today}
          icon={Clock}
          description="Actions recorded today"
        />

        <StatCard
          label="Create Actions"
          value={stats.creates}
          icon={Plus}
          description="New records created"
        />

        <StatCard
          label="Update Actions"
          value={stats.updates}
          icon={Pencil}
          description="Existing records modified"
        />
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* Filters */}
      <div className="rounded-2xl border border-white/10 bg-[#111113] p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search activities..."
              className="w-full rounded-xl border border-white/10 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
            />
          </div>

          <select
            value={actionFilter}
            onChange={(event) => setActionFilter(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-white/30"
          >
            {ACTION_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>

          <select
            value={entityFilter}
            onChange={(event) => setEntityFilter(event.target.value)}
            className="rounded-xl border border-white/10 bg-[#09090b] px-3 py-2.5 text-sm text-zinc-300 outline-none focus:border-white/30"
          >
            {ENTITY_FILTERS.map((filter) => (
              <option key={filter.value} value={filter.value}>
                {filter.label}
              </option>
            ))}
          </select>

          <button
            onClick={clearFilters}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-400 transition hover:bg-white/5 hover:text-white"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Activity Table */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-semibold">Activity History</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Showing {filteredLogs.length} matching records
            </p>
          </div>

          <span className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-400">
            Latest first
          </span>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] items-center justify-center gap-2 text-sm text-zinc-500">
            <LoaderCircle size={18} className="animate-spin" />
            Loading activity logs...
          </div>
        ) : paginatedLogs.length === 0 ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center px-5 text-center">
            <Activity size={30} className="mb-3 text-zinc-600" />
            <p className="text-sm font-medium text-zinc-300">
              No activity records found
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Activities will appear here once they are recorded.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500">
                    <th className="px-5 py-4 font-medium">Action</th>
                    <th className="px-5 py-4 font-medium">Section</th>
                    <th className="px-5 py-4 font-medium">Admin ID</th>
                    <th className="px-5 py-4 font-medium">Date & Time</th>
                    <th className="px-5 py-4 text-right font-medium">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {paginatedLogs.map((log) => (
                    <tr
                      key={log.id}
                      className="transition hover:bg-white/[0.02]"
                    >
                      <td className="px-5 py-4">
                        <ActionBadge action={log.action} />
                      </td>

                      <td className="px-5 py-4 text-sm text-zinc-300">
                        {formatEntity(log.entity_type)}
                      </td>

                      <td className="max-w-[160px] truncate px-5 py-4 font-mono text-xs text-zinc-500">
                        {log.admin_user_id || "System"}
                      </td>

                      <td className="px-5 py-4 text-xs text-zinc-400">
                        {formatDate(log.created_at)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <button
                          onClick={() => setSelectedLog(log)}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
                        >
                          <Eye size={14} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col justify-between gap-3 border-t border-white/10 px-5 py-4 sm:flex-row sm:items-center">
              <p className="text-xs text-zinc-500">
                Page {currentPage} of {totalPages}
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.max(1, page - 1))
                  }
                  disabled={currentPage === 1}
                  className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={16} />
                </button>

                <button
                  onClick={() =>
                    setCurrentPage((page) => Math.min(totalPages, page + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="rounded-lg border border-white/10 p-2 text-zinc-400 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Details Modal */}
      {selectedLog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setSelectedLog(null)}
        >
          <div
            className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#111113] shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <h2 className="font-semibold text-white">Activity Details</h2>
                <p className="mt-1 text-xs text-zinc-500">
                  Full information about this activity.
                </p>
              </div>

              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-5 p-5">
              <div>
                <p className="mb-2 text-xs text-zinc-500">Action</p>
                <ActionBadge action={selectedLog.action} />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs text-zinc-500">Entity Type</p>
                  <p className="text-sm text-zinc-200">
                    {formatEntity(selectedLog.entity_type)}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs text-zinc-500">Entity ID</p>
                  <p className="break-all font-mono text-xs text-zinc-300">
                    {selectedLog.entity_id || "Not specified"}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs text-zinc-500">Admin User ID</p>
                  <p className="break-all font-mono text-xs text-zinc-300">
                    {selectedLog.admin_user_id || "System"}
                  </p>
                </div>

                <div>
                  <p className="mb-2 text-xs text-zinc-500">Date & Time</p>
                  <p className="text-sm text-zinc-200">
                    {formatDate(selectedLog.created_at)}
                  </p>
                </div>
              </div>

              <div>
                <p className="mb-2 text-xs text-zinc-500">Additional Details</p>

                <DetailsValue value={selectedLog.details} />
              </div>

              <div className="border-t border-white/10 pt-4">
                <p className="mb-2 text-xs text-zinc-500">Log Record ID</p>
                <p className="break-all font-mono text-xs text-zinc-500">
                  {selectedLog.id}
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 p-4 text-right">
              <button
                onClick={() => setSelectedLog(null)}
                className="rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black hover:bg-zinc-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
