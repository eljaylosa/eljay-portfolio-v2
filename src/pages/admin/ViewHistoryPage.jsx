import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  CalendarDays,
  Clock3,
  Eye,
  Filter,
  History,
  LoaderCircle,
  Monitor,
  RefreshCw,
  RotateCcw,
  Smartphone,
  Tablet,
  Users,
  UserRound,
  ChevronLeft,
  ChevronRight,
  Layers,
  X,
  ArrowUpRight,
  Copy,
  Calendar,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";

import { supabase } from "../../services/supabase";

const PAGE_SIZE = 20;
const FETCH_SIZE = 1000;

const SECTIONS = [
  "profile",
  "projects",
  "skills",
  "experience",
  "education",
  "certificates",
  "contact",
];

function formatDate(date) {
  if (!date) return "Unknown";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDateTime(date) {
  if (!date) return "Unknown";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function formatRelativeDate(date) {
  if (!date) return "Unknown";

  const timestamp = new Date(date).getTime();

  if (Number.isNaN(timestamp)) return "Unknown";

  const difference = Date.now() - timestamp;
  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(difference / 3600000);
  const days = Math.floor(difference / 86400000);

  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return "Yesterday";
  if (days < 7) return `${days} days ago`;

  return formatDate(date);
}

function formatSection(section) {
  if (!section) return "Unknown Section";

  return section
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function formatPath(path) {
  if (!path || path === "/") return "Homepage";

  return path.split("/").filter(Boolean).map(formatSection).join(" / ");
}

function truncateId(value, length = 18) {
  if (!value) return "Unavailable";
  if (value.length <= length) return value;

  return `${value.slice(0, length)}...`;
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

      <p className="mt-4 text-3xl font-semibold text-white">
        {value.toLocaleString()}
      </p>

      <p className="mt-1 text-xs text-zinc-500">{description}</p>
    </div>
  );
}

function DeviceIcon({ device }) {
  if (device === "mobile") return <Smartphone size={15} />;
  if (device === "tablet") return <Tablet size={15} />;

  return <Monitor size={15} />;
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[220px] flex-col items-center justify-center text-center">
      <History size={30} className="mb-3 text-zinc-600" />

      <p className="text-sm text-zinc-400">{message}</p>

      <p className="mt-1 text-xs text-zinc-600">
        Visitor activity will appear here when someone explores your portfolio.
      </p>
    </div>
  );
}

function FilterSelect({ label, value, onChange, children, disabled = false }) {
  return (
    <div className="min-w-0">
      <label className="mb-2 block text-xs font-medium text-zinc-500">
        {label}
      </label>

      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2.5 text-sm text-zinc-300 outline-none transition focus:border-white/30 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {children}
      </select>
    </div>
  );
}

function DetailStat({ label, value, icon: Icon }) {
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
      <div className="flex items-center gap-2 text-zinc-500">
        <Icon size={14} />
        <span className="text-xs">{label}</span>
      </div>

      <p className="mt-2 text-2xl font-semibold text-white">
        {value.toLocaleString()}
      </p>
    </div>
  );
}

function EventIcon({ event }) {
  if (event.event_name === "section_view") {
    return <Layers size={15} />;
  }

  return <Eye size={15} />;
}

/* =========================================================
   CLEAR HISTORY CONFIRMATION MODAL
========================================================= */

function ClearHistoryModal({ open, onClose, onConfirm, clearing, error }) {
  if (!open) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center overflow-y-auto bg-black/80 p-4 backdrop-blur-sm"
      onClick={clearing ? undefined : onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl border border-red-500/20 bg-[#111113] p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-red-500/20 bg-red-500/10">
            <Trash2 size={21} className="text-red-400" />
          </div>

          <button
            onClick={onClose}
            disabled={clearing}
            className="rounded-lg border border-white/10 p-2 text-zinc-500 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
            aria-label="Close confirmation"
          >
            <X size={17} />
          </button>
        </div>

        <h2 className="mt-5 text-lg font-semibold text-white">
          Clear Visitor History?
        </h2>

        <p className="mt-2 text-sm leading-relaxed text-zinc-400">
          This will permanently delete all recorded visitor activity from your
          portfolio. This action cannot be undone.
        </p>

        <div className="mt-5 space-y-3 rounded-xl border border-white/10 bg-white/[0.025] p-4">
          <div className="flex items-start gap-3">
            <Trash2 size={15} className="mt-0.5 shrink-0 text-red-400" />

            <div>
              <p className="text-xs font-medium text-zinc-200">
                Activity records will be deleted
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                Page views, section visits, session activity, and recorded
                visitor events.
              </p>
            </div>
          </div>

          <div className="h-px bg-white/5" />

          <div className="flex items-start gap-3">
            <Users size={15} className="mt-0.5 shrink-0 text-emerald-400" />

            <div>
              <p className="text-xs font-medium text-zinc-200">
                Google visitor identities will be preserved
              </p>

              <p className="mt-1 text-[11px] leading-relaxed text-zinc-500">
                Connected display names, profile pictures, and identity records
                will remain saved.
              </p>
            </div>
          </div>
        </div>

        {error && (
          <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-xs leading-relaxed text-red-400">
            {error}
          </div>
        )}

        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            onClick={onClose}
            disabled={clearing}
            className="rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Cancel
          </button>

          <button
            onClick={onConfirm}
            disabled={clearing}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {clearing ? (
              <>
                <LoaderCircle size={15} className="animate-spin" />
                Clearing History...
              </>
            ) : (
              <>
                <Trash2 size={15} />
                Clear All History
              </>
            )}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* =========================================================
   VISITOR DETAILS MODAL
========================================================= */

function VisitorDetailsModal({
  visitorId,
  identity,
  details,
  loading,
  error,
  onClose,
  onRefresh,
  refreshing,
}) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!visitorId) return;

    const previousOverflow = document.body.style.overflow;
    const previousPaddingRight = document.body.style.paddingRight;

    const scrollbarWidth =
      window.innerWidth - document.documentElement.clientWidth;

    document.body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      document.body.style.overflow = previousOverflow;
      document.body.style.paddingRight = previousPaddingRight;
    };
  }, [visitorId]);

  useEffect(() => {
    if (!visitorId) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [visitorId, onClose]);

  if (!visitorId) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(visitorId);
      setCopied(true);

      window.setTimeout(() => setCopied(false), 1800);
    } catch (copyError) {
      console.error("[Visitor Details] Copy failed:", copyError);
    }
  };

  const sessions = details?.sessions || [];
  const visitor = details?.visitor;

  return createPortal(
    <div
      className="fixed inset-0 z-[9999] overflow-y-auto overscroll-y-contain bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <div className="min-h-full w-full px-3 py-4 sm:px-6 sm:py-6">
        <div
          className="mx-auto flex min-h-[calc(100dvh-2rem)] w-full max-w-5xl flex-col rounded-2xl border border-white/10 bg-[#101012] shadow-2xl sm:min-h-[calc(100dvh-3rem)]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/10 bg-[#101012] px-5 py-5 sm:px-7">
            <div className="min-w-0">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <div className="rounded-lg border border-white/10 bg-white/[0.04] p-2">
                  <UserRound size={17} className="text-zinc-300" />
                </div>

                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-500">
                  Visitor Profile
                </span>

                {visitor?.returning && (
                  <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-400">
                    Returning Visitor
                  </span>
                )}

                {visitor && !visitor.returning && (
                  <span className="rounded-full bg-white/5 px-2 py-1 text-[10px] text-zinc-400">
                    New Visitor
                  </span>
                )}
              </div>

              <h2 className="break-all font-mono text-sm font-semibold text-white sm:text-base">
                {visitorId}
              </h2>

              <p className="mt-1 text-xs text-zinc-500">
                Anonymous browser identifier
              </p>

              {identity ? (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
                  {identity.avatar_url ? (
                    <img
                      src={identity.avatar_url}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="h-11 w-11 rounded-full border border-emerald-400/20 object-cover"
                    />
                  ) : (
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-emerald-400/20 bg-emerald-400/10 text-sm font-semibold text-emerald-300">
                      {(identity.display_name || "V").charAt(0).toUpperCase()}
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-white">
                      {identity.display_name || "Identified visitor"}
                    </p>

                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-emerald-400">
                      Google identity connected
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 inline-flex rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-[10px] text-zinc-500">
                  Anonymous visitor · No Google identity connected
                </p>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <button
                onClick={handleCopy}
                title="Copy Visitor ID"
                className="rounded-lg border border-white/10 p-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                {copied ? (
                  <span className="text-xs text-emerald-400">Copied</span>
                ) : (
                  <Copy size={16} />
                )}
              </button>

              <button
                onClick={onClose}
                title="Close"
                className="rounded-lg border border-white/10 p-2.5 text-zinc-400 transition hover:bg-white/5 hover:text-white"
              >
                <X size={17} />
              </button>
            </div>
          </div>

          <div className="flex-1 p-5 sm:p-7">
            {loading ? (
              <div className="flex min-h-[350px] items-center justify-center gap-3 text-sm text-zinc-400">
                <LoaderCircle size={20} className="animate-spin" />
                Loading complete visitor history...
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-5">
                <p className="text-sm text-red-400">{error}</p>

                <button
                  onClick={onRefresh}
                  className="mt-3 text-xs text-zinc-300 underline"
                >
                  Try again
                </button>
              </div>
            ) : details ? (
              <div className="space-y-7">
                <section>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        Visitor Overview
                      </h3>

                      <p className="mt-1 text-xs text-zinc-500">
                        Statistics across all recorded sessions.
                      </p>
                    </div>

                    <button
                      onClick={onRefresh}
                      disabled={refreshing}
                      className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
                    >
                      <RefreshCw
                        size={13}
                        className={refreshing ? "animate-spin" : ""}
                      />
                      Refresh
                    </button>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                    <DetailStat
                      label="Total Activity"
                      value={visitor.totalEvents}
                      icon={Activity}
                    />

                    <DetailStat
                      label="Page Views"
                      value={visitor.pageViews}
                      icon={Eye}
                    />

                    <DetailStat
                      label="Sessions"
                      value={visitor.sessionCount}
                      icon={Monitor}
                    />

                    <DetailStat
                      label="Sections Explored"
                      value={visitor.sections.length}
                      icon={Layers}
                    />
                  </div>
                </section>

                <section className="grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Calendar size={14} />
                      First Seen
                    </div>

                    <p className="mt-2 text-sm font-medium text-white">
                      {formatDateTime(visitor.firstSeen)}
                    </p>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-white/[0.025] p-4">
                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <Clock3 size={14} />
                      Last Seen
                    </div>

                    <p className="mt-2 text-sm font-medium text-white">
                      {formatDateTime(visitor.lastSeen)}
                    </p>

                    <p className="mt-1 text-xs text-zinc-500">
                      {formatRelativeDate(visitor.lastSeen)}
                    </p>
                  </div>
                </section>

                <section>
                  <h3 className="mb-3 text-sm font-semibold text-white">
                    Explored Sections
                  </h3>

                  {visitor.sections.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {visitor.sections.map((section) => (
                        <span
                          key={section}
                          className="rounded-lg border border-white/10 bg-white/[0.035] px-3 py-2 text-xs text-zinc-300"
                        >
                          {formatSection(section)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-zinc-500">
                      No section visits recorded.
                    </p>
                  )}
                </section>

                <section>
                  <div className="mb-4">
                    <h3 className="text-sm font-semibold text-white">
                      Browsing Timeline
                    </h3>

                    <p className="mt-1 text-xs text-zinc-500">
                      All recorded page and section visits, grouped by session.
                    </p>
                  </div>

                  {sessions.length === 0 ? (
                    <EmptyState message="No session activity found." />
                  ) : (
                    <div className="space-y-4">
                      {sessions.map((session, sessionIndex) => (
                        <div
                          key={session.sessionId || `session-${sessionIndex}`}
                          className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]"
                        >
                          <div className="flex flex-col justify-between gap-3 border-b border-white/10 bg-white/[0.025] px-4 py-4 sm:flex-row sm:items-center">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-semibold text-white">
                                  Session {sessions.length - sessionIndex}
                                </span>

                                <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-zinc-400">
                                  {session.events.length} activities
                                </span>
                              </div>

                              <p className="mt-2 break-all font-mono text-[10px] text-zinc-500">
                                {session.sessionId || "Session ID unavailable"}
                              </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-500">
                              <span className="inline-flex items-center gap-1.5">
                                <DeviceIcon device={session.device} />

                                <span className="capitalize">
                                  {session.device || "Unknown"}
                                </span>
                              </span>

                              <span>{formatDateTime(session.lastSeen)}</span>
                            </div>
                          </div>

                          <div className="p-4">
                            <div className="space-y-4">
                              {session.events.map((event) => {
                                const isSection =
                                  event.event_name === "section_view";

                                const title = isSection
                                  ? formatSection(event.metadata?.section)
                                  : formatPath(event.page_path);

                                return (
                                  <div key={event.id} className="flex gap-3">
                                    <div className="relative flex w-8 shrink-0 justify-center">
                                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400">
                                        <EventIcon event={event} />
                                      </div>
                                    </div>

                                    <div className="min-w-0 flex-1 border-b border-white/5 pb-4 last:border-0 last:pb-0">
                                      <div className="flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-sm font-medium text-zinc-200">
                                          {title}
                                        </p>

                                        <span className="text-[10px] text-zinc-500">
                                          {formatDateTime(event.created_at)}
                                        </span>
                                      </div>

                                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                                        <span>
                                          {isSection
                                            ? "Section Visit"
                                            : "Page Visit"}
                                        </span>

                                        <span>·</span>

                                        <span className="break-all">
                                          {event.page_path || "/"}
                                        </span>
                                      </div>

                                      {event.referrer && (
                                        <p className="mt-2 flex items-center gap-1.5 break-all text-[10px] text-zinc-600">
                                          <ExternalLink size={11} />
                                          Referrer: {event.referrer}
                                        </p>
                                      )}
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                <p className="border-t border-white/10 pt-4 text-[11px] leading-relaxed text-zinc-600">
                  Visitor activity is grouped by browser visitor ID. A Google
                  display name and profile picture appear only when the visitor
                  voluntarily connected their identity. One person may still
                  have multiple visitor IDs across different browsers or
                  devices. Activity only includes events successfully recorded
                  by the portfolio.
                </p>
              </div>
            ) : null}
          </div>

          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#101012] px-5 py-4 sm:px-7">
            <p className="text-[10px] text-zinc-600">
              ELJAY STUDIO · ANONYMOUS VISITOR DETAILS
            </p>

            <button
              onClick={onClose}
              className="rounded-lg border border-white/10 px-4 py-2 text-xs text-zinc-300 transition hover:bg-white/5"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}

/* =========================================================
   VISITOR GROUP CARD
========================================================= */

function VisitorGroupCard({
  group,
  stats,
  identity,
  expanded,
  onToggle,
  onOpenDetails,
  onDelete,
  deleting,
}) {
  const visitor = stats[group.visitorId] || {};
  const latestEvent = group.events[0];
  const isReturning = visitor.returning;

  return (
    <article className="overflow-hidden rounded-xl border border-white/10 bg-white/[0.02] transition hover:border-white/20">
      <div className="p-4 sm:p-5">
        <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
          <div className="flex min-w-0 gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.04]">
              {identity?.avatar_url ? (
                <img
                  src={identity.avatar_url}
                  alt=""
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <UserRound size={19} className="text-zinc-300" />
              )}
            </div>

            <div className="min-w-0 flex-1">
              {identity && (
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-white">
                    {identity.display_name || "Identified visitor"}
                  </span>

                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-emerald-400">
                    Google connected
                  </span>
                </div>
              )}

              {!identity && (
                <p className="mb-1 text-xs text-zinc-500">Anonymous visitor</p>
              )}

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => onOpenDetails(group.visitorId)}
                  className="break-all text-left font-mono text-sm font-semibold text-white underline decoration-white/20 underline-offset-4 transition hover:text-zinc-300"
                  title="Open visitor profile"
                >
                  {truncateId(group.visitorId, 32)}
                </button>

                {isReturning ? (
                  <span className="rounded-full bg-emerald-500/10 px-2 py-1 text-[10px] font-medium text-emerald-400">
                    Returning Visitor
                  </span>
                ) : (
                  <span className="rounded-full bg-white/5 px-2 py-1 text-[10px] font-medium text-zinc-400">
                    {visitor.sessionCount ? "New Visitor" : "Visitor"}
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-zinc-500">
                Last activity: {formatRelativeDate(group.lastSeen)}
                <span className="mx-2">·</span>
                {formatDateTime(group.lastSeen)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:gap-6 xl:min-w-[330px]">
            <div>
              <p className="text-[10px] text-zinc-600">Activities</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {group.events.length}
              </p>
            </div>

            <div>
              <p className="text-[10px] text-zinc-600">Sessions</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {visitor.sessionCount ?? "—"}
              </p>
            </div>

            <div>
              <p className="text-[10px] text-zinc-600">Sections</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {visitor.sections?.length ?? "—"}
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/5 pt-3 text-[11px] text-zinc-500">
          <span className="inline-flex items-center gap-1.5">
            <DeviceIcon device={latestEvent.device_type} />

            <span className="capitalize">
              {latestEvent.device_type || "Unknown device"}
            </span>
          </span>

          {visitor.pageViews !== undefined && (
            <span className="inline-flex items-center gap-1.5">
              <Eye size={12} />
              {visitor.pageViews} page views
            </span>
          )}

          {visitor.firstSeen && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays size={12} />
              First seen: {formatDate(visitor.firstSeen)}
            </span>
          )}
        </div>

        {visitor.sections?.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className="text-[10px] text-zinc-600">Explored:</span>

            {visitor.sections.map((section) => (
              <span
                key={section}
                className="rounded-md border border-white/5 bg-white/[0.03] px-2 py-1 text-[10px] text-zinc-400"
              >
                {formatSection(section)}
              </span>
            ))}
          </div>
        )}

        {/* Expand and Delete Controls */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onToggle}
              className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              {expanded ? (
                <>
                  <ChevronUp size={14} />
                  Hide Activity
                </>
              ) : (
                <>
                  <ChevronDown size={14} />
                  View {group.events.length} Activities
                </>
              )}
            </button>

            <button
              onClick={() => onOpenDetails(group.visitorId)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-400 transition hover:bg-white/5 hover:text-white"
            >
              Full Visitor Profile
              <ArrowUpRight size={14} />
            </button>
          </div>

          <button
            onClick={onDelete}
            disabled={deleting}
            title="Delete this visitor's activity history"
            className="inline-flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/[0.06] px-3 py-2 text-xs text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {deleting ? (
              <>
                <LoaderCircle size={13} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={13} />
                Delete Visitor
              </>
            )}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="border-t border-white/10 bg-black/20 p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h3 className="text-xs font-semibold text-white">
                Browsing Activity
              </h3>

              <p className="mt-1 text-[10px] text-zinc-500">
                Activities from this visitor, newest first.
              </p>
            </div>

            <span className="rounded-md bg-white/5 px-2 py-1 text-[10px] text-zinc-400">
              {group.events.length} records
            </span>
          </div>

          <div className="space-y-3">
            {group.events.map((event) => {
              const isSection = event.event_name === "section_view";

              const title = isSection
                ? formatSection(event.metadata?.section)
                : formatPath(event.page_path);

              return (
                <div
                  key={event.id}
                  className="flex gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-3"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-400">
                    <EventIcon event={event} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="text-sm font-medium text-zinc-200">
                        {title}
                      </p>

                      <span className="text-[10px] text-zinc-500">
                        {formatDateTime(event.created_at)}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-zinc-500">
                      <span>{isSection ? "Section Visit" : "Page Visit"}</span>

                      <span>·</span>

                      <span className="break-all">
                        {event.page_path || "/"}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-[10px] text-zinc-600">
                      <span className="inline-flex items-center gap-1">
                        <DeviceIcon device={event.device_type} />

                        <span className="capitalize">
                          {event.device_type || "Unknown"}
                        </span>
                      </span>

                      <span>Session: {truncateId(event.session_id, 22)}</span>
                    </div>

                    {event.referrer && (
                      <p className="mt-2 break-all text-[10px] text-zinc-600">
                        Referrer: {event.referrer}
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
}

/* =========================================================
   MAIN VIEW HISTORY PAGE
========================================================= */

export default function ViewHistoryPage() {
  const [events, setEvents] = useState([]);
  const [visitorStats, setVisitorStats] = useState({});
  const [visitorIdentities, setVisitorIdentities] = useState({});

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [page, setPage] = useState(0);

  const [eventFilter, setEventFilter] = useState("all");
  const [sectionFilter, setSectionFilter] = useState("all");
  const [deviceFilter, setDeviceFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [expandedVisitors, setExpandedVisitors] = useState({});

  // Visitor Details Modal
  const [selectedVisitorId, setSelectedVisitorId] = useState(null);
  const [visitorDetails, setVisitorDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsRefreshing, setDetailsRefreshing] = useState(false);
  const [detailsError, setDetailsError] = useState("");
  const [detailsRefreshKey, setDetailsRefreshKey] = useState(0);

  // Clear History
  const [showClearConfirmation, setShowClearConfirmation] = useState(false);
  const [clearingHistory, setClearingHistory] = useState(false);
  const [clearHistoryError, setClearHistoryError] = useState("");
  const [clearHistorySuccess, setClearHistorySuccess] = useState("");

  // Individual Visitor Deletion
  const [deletingVisitorId, setDeletingVisitorId] = useState(null);
  const [deleteVisitorError, setDeleteVisitorError] = useState("");
  const [deleteVisitorSuccess, setDeleteVisitorSuccess] = useState("");

  const filteredEvents = useMemo(() => {
    return events;
  }, [events]);

  // Group every activity belonging to the same visitor.
  const visitorGroups = useMemo(() => {
    const groups = new Map();

    filteredEvents.forEach((event) => {
      const visitorId = event.visitor_id;

      if (!visitorId) return;

      if (!groups.has(visitorId)) {
        groups.set(visitorId, {
          visitorId,
          events: [],
          lastSeen: event.created_at,
        });
      }

      const group = groups.get(visitorId);

      group.events.push(event);

      if (
        new Date(event.created_at).getTime() >
        new Date(group.lastSeen).getTime()
      ) {
        group.lastSeen = event.created_at;
      }
    });

    return [...groups.values()]
      .map((group) => ({
        ...group,
        events: group.events.sort(
          (a, b) =>
            new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        ),
      }))
      .sort(
        (a, b) =>
          new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()
      );
  }, [filteredEvents]);

  // Search across visitor IDs and all activities belonging to each visitor.
  const searchedGroups = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) return visitorGroups;

    return visitorGroups.filter((group) => {
      const identity = visitorIdentities[group.visitorId];

      if (group.visitorId.toLowerCase().includes(normalizedSearch)) {
        return true;
      }

      if (identity?.display_name?.toLowerCase().includes(normalizedSearch)) {
        return true;
      }

      return group.events.some((event) => {
        return (
          event.session_id?.toLowerCase().includes(normalizedSearch) ||
          event.page_path?.toLowerCase().includes(normalizedSearch) ||
          event.metadata?.section?.toLowerCase().includes(normalizedSearch)
        );
      });
    });
  }, [visitorGroups, visitorIdentities, search]);

  const totalVisitors = searchedGroups.length;
  const totalPages = Math.max(1, Math.ceil(totalVisitors / PAGE_SIZE));

  const currentGroups = useMemo(() => {
    const start = page * PAGE_SIZE;
    return searchedGroups.slice(start, start + PAGE_SIZE);
  }, [searchedGroups, page]);

  // Load voluntarily connected Google identities.
  useEffect(() => {
    let active = true;

    async function loadVisitorIdentities() {
      try {
        const identities = [];
        let offset = 0;

        while (true) {
          const { data, error: identityError } = await supabase
            .from("visitor_identities")
            .select("visitor_id, display_name, avatar_url, updated_at")
            .order("updated_at", { ascending: false })
            .range(offset, offset + FETCH_SIZE - 1);

          if (identityError) throw identityError;

          identities.push(...(data || []));

          if (!data || data.length < FETCH_SIZE) break;

          offset += FETCH_SIZE;
        }

        if (!active) return;

        const identityMap = {};

        // Newest identity record wins if multiple accounts linked a browser ID.
        identities.forEach((identity) => {
          if (!identityMap[identity.visitor_id]) {
            identityMap[identity.visitor_id] = identity;
          }
        });

        setVisitorIdentities(identityMap);
      } catch (identityError) {
        console.error("[Visitor Identities]", identityError);

        if (active) setVisitorIdentities({});
      }
    }

    loadVisitorIdentities();

    return () => {
      active = false;
    };
  }, [events]);

  // Load statistics across all matching recorded activity for visible visitors.
  useEffect(() => {
    let active = true;

    async function loadCurrentVisitorStats() {
      const visitorIds = currentGroups.map((group) => group.visitorId);

      if (visitorIds.length === 0) {
        setVisitorStats({});
        return;
      }

      try {
        const records = [];

        for (let offset = 0; offset < visitorIds.length; offset += 100) {
          const batch = visitorIds.slice(offset, offset + 100);
          let rangeStart = 0;

          while (true) {
            const { data, error: queryError } = await supabase
              .from("portfolio_events")
              .select(
                "visitor_id, session_id, event_name, metadata, created_at"
              )
              .in("visitor_id", batch)
              .in("event_name", ["page_view", "section_view"])
              .order("created_at", { ascending: true })
              .range(rangeStart, rangeStart + FETCH_SIZE - 1);

            if (queryError) throw queryError;

            records.push(...(data || []));

            if (!data || data.length < FETCH_SIZE) break;

            rangeStart += FETCH_SIZE;
          }
        }

        if (!active) return;

        const grouped = {};

        visitorIds.forEach((visitorId) => {
          grouped[visitorId] = {
            sessions: new Set(),
            sections: new Set(),
            pageViews: 0,
            firstSeen: null,
            lastSeen: null,
          };
        });

        records.forEach((record) => {
          const visitor = grouped[record.visitor_id];

          if (!visitor) return;

          if (record.session_id) {
            visitor.sessions.add(record.session_id);
          }

          if (record.event_name === "page_view") {
            visitor.pageViews += 1;
          }

          if (record.event_name === "section_view") {
            const section = record.metadata?.section;

            if (section) visitor.sections.add(section);
          }

          if (record.created_at) {
            if (
              !visitor.firstSeen ||
              new Date(record.created_at) < new Date(visitor.firstSeen)
            ) {
              visitor.firstSeen = record.created_at;
            }

            if (
              !visitor.lastSeen ||
              new Date(record.created_at) > new Date(visitor.lastSeen)
            ) {
              visitor.lastSeen = record.created_at;
            }
          }
        });

        const result = {};

        Object.entries(grouped).forEach(([visitorId, visitor]) => {
          result[visitorId] = {
            sessionCount: visitor.sessions.size,
            pageViews: visitor.pageViews,
            sections: [...visitor.sections].sort(),
            firstSeen: visitor.firstSeen,
            lastSeen: visitor.lastSeen,
            returning: visitor.sessions.size >= 2,
          };
        });

        setVisitorStats(result);
      } catch (statsError) {
        console.error("[Visitor Statistics]", statsError);
      }
    }

    loadCurrentVisitorStats();

    return () => {
      active = false;
    };
  }, [currentGroups]);

  // Load filtered activity records.
  useEffect(() => {
    let active = true;

    async function loadHistory() {
      setLoading(true);
      setError("");

      try {
        let query = supabase
          .from("portfolio_events")
          .select(
            "id, event_name, page_path, visitor_id, session_id, referrer, device_type, metadata, created_at"
          )
          .in("event_name", ["page_view", "section_view"])
          .order("created_at", { ascending: false });

        if (eventFilter !== "all") {
          query = query.eq("event_name", eventFilter);
        }

        if (sectionFilter !== "all") {
          query = query
            .eq("event_name", "section_view")
            .eq("metadata->>section", sectionFilter);
        }

        if (deviceFilter !== "all") {
          query = query.eq("device_type", deviceFilter);
        }

        const allRecords = [];
        let offset = 0;

        while (true) {
          const { data, error: queryError } = await query.range(
            offset,
            offset + FETCH_SIZE - 1
          );

          if (queryError) throw queryError;

          allRecords.push(...(data || []));

          if (!data || data.length < FETCH_SIZE) break;

          offset += FETCH_SIZE;
        }

        if (!active) return;

        setEvents(allRecords);
        setExpandedVisitors({});
      } catch (fetchError) {
        console.error("[View History]", fetchError);

        if (!active) return;

        setError(
          fetchError.message ||
            "Unable to load visitor history. Please check your database permissions."
        );

        setEvents([]);
        setVisitorStats({});
      } finally {
        if (active) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    }

    loadHistory();

    return () => {
      active = false;
    };
  }, [eventFilter, sectionFilter, deviceFilter, refreshing]);

  // Keep pagination within bounds when filters or search change.
  useEffect(() => {
    if (page > totalPages - 1) {
      setPage(Math.max(0, totalPages - 1));
    }
  }, [page, totalPages]);

  // Load complete visitor details.
  useEffect(() => {
    if (!selectedVisitorId) return;

    let active = true;

    async function loadDetails() {
      setDetailsLoading(true);
      setDetailsError("");
      setVisitorDetails(null);

      try {
        const records = [];
        let offset = 0;

        while (true) {
          const { data, error: queryError } = await supabase
            .from("portfolio_events")
            .select(
              "id, event_name, page_path, visitor_id, session_id, referrer, device_type, metadata, created_at"
            )
            .eq("visitor_id", selectedVisitorId)
            .in("event_name", ["page_view", "section_view"])
            .order("created_at", { ascending: false })
            .range(offset, offset + FETCH_SIZE - 1);

          if (queryError) throw queryError;

          records.push(...(data || []));

          if (!data || data.length < FETCH_SIZE) break;

          offset += FETCH_SIZE;
        }

        if (!active) return;

        const sessionsMap = new Map();
        const sections = new Set();

        let pageViews = 0;
        let firstSeen = null;
        let lastSeen = null;

        records.forEach((event) => {
          const timestamp = new Date(event.created_at).getTime();

          if (!firstSeen || timestamp < new Date(firstSeen).getTime()) {
            firstSeen = event.created_at;
          }

          if (!lastSeen || timestamp > new Date(lastSeen).getTime()) {
            lastSeen = event.created_at;
          }

          if (event.event_name === "page_view") {
            pageViews += 1;
          }

          if (event.event_name === "section_view") {
            const section = event.metadata?.section;

            if (section) sections.add(section);
          }

          const sessionKey = event.session_id || "unknown-session";

          if (!sessionsMap.has(sessionKey)) {
            sessionsMap.set(sessionKey, {
              sessionId: event.session_id,
              events: [],
              device: event.device_type,
              firstSeen: event.created_at,
              lastSeen: event.created_at,
            });
          }

          const session = sessionsMap.get(sessionKey);

          session.events.push(event);

          if (
            new Date(event.created_at).getTime() >
            new Date(session.lastSeen).getTime()
          ) {
            session.lastSeen = event.created_at;
          }

          if (
            new Date(event.created_at).getTime() <
            new Date(session.firstSeen).getTime()
          ) {
            session.firstSeen = event.created_at;
          }

          if (!session.device && event.device_type) {
            session.device = event.device_type;
          }
        });

        const sessionList = [...sessionsMap.values()]
          .map((session) => ({
            ...session,
            events: session.events.sort(
              (a, b) =>
                new Date(b.created_at).getTime() -
                new Date(a.created_at).getTime()
            ),
          }))
          .sort(
            (a, b) =>
              new Date(b.lastSeen).getTime() - new Date(a.lastSeen).getTime()
          );

        const validSessionCount = sessionList.filter(
          (session) => session.sessionId
        ).length;

        const visitor = {
          totalEvents: records.length,
          pageViews,
          sessionCount: validSessionCount,
          sections: [...sections].sort(),
          firstSeen,
          lastSeen,
          returning: validSessionCount >= 2,
        };

        setVisitorDetails({
          visitor,
          sessions: sessionList,
        });
      } catch (fetchError) {
        console.error("[Visitor Details]", fetchError);

        if (active) {
          setDetailsError(
            fetchError.message || "Unable to load visitor details."
          );
        }
      } finally {
        if (active) {
          setDetailsLoading(false);
          setDetailsRefreshing(false);
        }
      }
    }

    loadDetails();

    return () => {
      active = false;
    };
  }, [selectedVisitorId, detailsRefreshKey]);

  function handleRefresh() {
    if (loading || clearingHistory || deletingVisitorId) return;

    setClearHistorySuccess("");
    setDeleteVisitorSuccess("");
    setRefreshing(true);
  }

  function handleFilterChange(setter) {
    return (value) => {
      setter(value);
      setPage(0);
      setExpandedVisitors({});
    };
  }

  function openVisitorDetails(visitorId) {
    if (!visitorId) return;

    setSelectedVisitorId(visitorId);
    setVisitorDetails(null);
    setDetailsError("");
    setDetailsRefreshing(false);
  }

  function refreshVisitorDetails() {
    setDetailsRefreshing(true);
    setDetailsRefreshKey((current) => current + 1);
  }

  function closeVisitorDetails() {
    setSelectedVisitorId(null);
    setVisitorDetails(null);
    setDetailsError("");
    setDetailsRefreshing(false);
  }

  function toggleVisitor(visitorId) {
    setExpandedVisitors((current) => ({
      ...current,
      [visitorId]: !current[visitorId],
    }));
  }

  // Delete all activity belonging to one visitor.
  // Google identity records are intentionally preserved.
  async function handleDeleteVisitor(visitorId) {
    if (!visitorId || deletingVisitorId || clearingHistory) return;

    const identity = visitorIdentities[visitorId];
    const visitorName = identity?.display_name || "this anonymous visitor";

    const confirmed = window.confirm(
      `Delete all recorded activity for ${visitorName}?\n\n` +
        `This will permanently remove every activity record associated with this Visitor ID.\n\n` +
        `Google identity information will be preserved.`
    );

    if (!confirmed) return;

    setDeletingVisitorId(visitorId);
    setDeleteVisitorError("");
    setDeleteVisitorSuccess("");
    setClearHistorySuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("portfolio_events")
        .delete()
        .eq("visitor_id", visitorId)
        .not("id", "is", null);

      if (deleteError) throw deleteError;

      // Remove this visitor's activity from the current view.
      setEvents((current) =>
        current.filter((event) => event.visitor_id !== visitorId)
      );

      setVisitorStats((current) => {
        const updated = { ...current };
        delete updated[visitorId];
        return updated;
      });

      setExpandedVisitors((current) => {
        const updated = { ...current };
        delete updated[visitorId];
        return updated;
      });

      // Close the visitor details modal if it belongs to this visitor.
      if (selectedVisitorId === visitorId) {
        setSelectedVisitorId(null);
        setVisitorDetails(null);
        setDetailsError("");
        setDetailsLoading(false);
        setDetailsRefreshing(false);
      }

      setDeleteVisitorSuccess(
        `Activity history for ${visitorName} has been deleted. Google identity information was preserved.`
      );
    } catch (deleteError) {
      console.error("[Delete Visitor History]", deleteError);

      setDeleteVisitorError(
        deleteError.message ||
          "Unable to delete this visitor's history. Check your database permissions."
      );
    } finally {
      setDeletingVisitorId(null);
    }
  }

  // Clear all visitor activity while preserving visitor identities.
  async function handleClearHistory() {
    if (clearingHistory || deletingVisitorId) return;

    setClearingHistory(true);
    setClearHistoryError("");
    setClearHistorySuccess("");
    setDeleteVisitorError("");
    setDeleteVisitorSuccess("");

    try {
      const { error: deleteError } = await supabase
        .from("portfolio_events")
        .delete()
        .not("id", "is", null);

      if (deleteError) throw deleteError;

      setEvents([]);
      setVisitorStats({});
      setExpandedVisitors({});
      setPage(0);

      setSelectedVisitorId(null);
      setVisitorDetails(null);
      setDetailsError("");
      setDetailsLoading(false);
      setDetailsRefreshing(false);

      setEventFilter("all");
      setSectionFilter("all");
      setDeviceFilter("all");
      setSearch("");

      setShowClearConfirmation(false);

      setClearHistorySuccess(
        "Visitor activity history has been cleared. Google visitor identities were preserved."
      );

      setRefreshing(true);
    } catch (clearError) {
      console.error("[Clear Visitor History]", clearError);

      setClearHistoryError(
        clearError.message ||
          "Unable to clear visitor history. Check your database permissions."
      );
    } finally {
      setClearingHistory(false);
    }
  }

  const pageStats = useMemo(() => {
    let returningVisitors = 0;

    currentGroups.forEach((group) => {
      if (visitorStats[group.visitorId]?.returning) {
        returningVisitors += 1;
      }
    });

    return {
      uniqueVisitors: currentGroups.length,
      returningVisitors,
    };
  }, [currentGroups, visitorStats]);

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Workspace / Insights
          </p>

          <h1 className="text-2xl font-semibold tracking-tight">
            View History
          </h1>

          <p className="mt-1 text-sm text-zinc-400">
            Explore identified and anonymous visitor activity across your
            portfolio.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => {
              setClearHistoryError("");
              setClearHistorySuccess("");
              setDeleteVisitorError("");
              setDeleteVisitorSuccess("");
              setShowClearConfirmation(true);
            }}
            disabled={
              loading ||
              refreshing ||
              clearingHistory ||
              Boolean(deletingVisitorId)
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 bg-red-500/[0.06] px-4 py-2.5 text-sm text-red-400 transition hover:border-red-500/40 hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Trash2 size={16} />
            Clear History
          </button>

          <button
            onClick={handleRefresh}
            disabled={
              loading ||
              refreshing ||
              clearingHistory ||
              Boolean(deletingVisitorId)
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw size={16} className={refreshing ? "animate-spin" : ""} />
            Refresh History
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      )}

      {clearHistorySuccess && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">
          <p className="text-sm text-emerald-400">{clearHistorySuccess}</p>

          <button
            onClick={() => setClearHistorySuccess("")}
            className="text-xs text-emerald-400/70 transition hover:text-emerald-300"
          >
            Dismiss
          </button>
        </div>
      )}

      {deleteVisitorError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
          <p className="text-sm text-red-400">{deleteVisitorError}</p>

          <button
            onClick={() => setDeleteVisitorError("")}
            className="shrink-0 text-xs text-red-400/70 transition hover:text-red-300"
          >
            Dismiss
          </button>
        </div>
      )}

      {deleteVisitorSuccess && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.06] px-4 py-3">
          <p className="text-sm text-emerald-400">{deleteVisitorSuccess}</p>

          <button
            onClick={() => setDeleteVisitorSuccess("")}
            className="shrink-0 text-xs text-emerald-400/70 transition hover:text-emerald-300"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Summary */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total Visitors"
          value={totalVisitors}
          icon={Users}
          description="Unique anonymous visitor IDs matching filters"
        />

        <StatCard
          label="Visitors on This Page"
          value={pageStats.uniqueVisitors}
          icon={UserRound}
          description="Unique visitors on the current page"
        />

        <StatCard
          label="Returning Visitors"
          value={pageStats.returningVisitors}
          icon={RotateCcw}
          description="Seen in at least two distinct sessions"
        />
      </div>

      {/* Filters */}
      <section className="rounded-2xl border border-white/10 bg-[#111113] p-5">
        <div className="mb-5 flex items-center gap-2">
          <Filter size={17} className="text-zinc-400" />
          <h2 className="text-sm font-semibold text-white">Filter Activity</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <FilterSelect
            label="Event Type"
            value={eventFilter}
            onChange={(value) => {
              setEventFilter(value);

              if (value === "page_view") {
                setSectionFilter("all");
              }

              setPage(0);
              setExpandedVisitors({});
            }}
          >
            <option value="all">All Activity</option>
            <option value="page_view">Page Visits</option>
            <option value="section_view">Section Visits</option>
          </FilterSelect>

          <FilterSelect
            label="Portfolio Section"
            value={sectionFilter}
            disabled={eventFilter === "page_view"}
            onChange={handleFilterChange(setSectionFilter)}
          >
            <option value="all">All Sections</option>

            {SECTIONS.map((section) => (
              <option key={section} value={section}>
                {formatSection(section)}
              </option>
            ))}
          </FilterSelect>

          <FilterSelect
            label="Device"
            value={deviceFilter}
            onChange={handleFilterChange(setDeviceFilter)}
          >
            <option value="all">All Devices</option>
            <option value="desktop">Desktop</option>
            <option value="mobile">Mobile</option>
            <option value="tablet">Tablet</option>
          </FilterSelect>

          <div className="min-w-0">
            <label className="mb-2 block text-xs font-medium text-zinc-500">
              Search Visitors
            </label>

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
                setExpandedVisitors({});
              }}
              placeholder="Name, visitor ID, session ID, page..."
              className="w-full rounded-xl border border-white/10 bg-[#111113] px-3 py-2.5 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-white/30"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/5 pt-4">
          <p className="text-xs text-zinc-500">
            Heartbeats are excluded. Activities are grouped by anonymous visitor
            ID.
          </p>

          <button
            onClick={() => {
              setEventFilter("all");
              setSectionFilter("all");
              setDeviceFilter("all");
              setSearch("");
              setPage(0);
              setExpandedVisitors({});
            }}
            className="text-xs text-zinc-400 transition hover:text-white"
          >
            Reset Filters
          </button>
        </div>
      </section>

      {/* Grouped Visitor History */}
      <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
          <div>
            <h2 className="font-semibold text-white">Visitor History</h2>

            <p className="mt-1 text-xs text-zinc-500">
              Each anonymous visitor has one expandable activity group.
            </p>
          </div>

          <span className="rounded-lg border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-zinc-400">
            {totalVisitors.toLocaleString()} visitors
          </span>
        </div>

        <div className="p-5">
          {loading ? (
            <div className="flex min-h-[250px] items-center justify-center gap-3 text-sm text-zinc-400">
              <LoaderCircle size={20} className="animate-spin" />
              Loading grouped visitor history...
            </div>
          ) : currentGroups.length === 0 ? (
            <EmptyState
              message={
                search
                  ? "No visitors match your search."
                  : "No visitor activity found."
              }
            />
          ) : (
            <div className="space-y-3">
              {currentGroups.map((group) => (
                <VisitorGroupCard
                  key={group.visitorId}
                  group={group}
                  stats={visitorStats}
                  identity={visitorIdentities[group.visitorId] || null}
                  expanded={Boolean(expandedVisitors[group.visitorId])}
                  onToggle={() => toggleVisitor(group.visitorId)}
                  onOpenDetails={openVisitorDetails}
                  onDelete={() => handleDeleteVisitor(group.visitorId)}
                  deleting={deletingVisitorId === group.visitorId}
                />
              ))}
            </div>
          )}

          {/* Pagination */}
          {!loading && totalVisitors > 0 && (
            <div className="mt-6 flex flex-col justify-between gap-3 border-t border-white/10 pt-5 sm:flex-row sm:items-center">
              <p className="text-xs text-zinc-500">
                Showing {page * PAGE_SIZE + 1}–
                {Math.min((page + 1) * PAGE_SIZE, totalVisitors)} of{" "}
                {totalVisitors.toLocaleString()} visitors
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setPage((current) => Math.max(0, current - 1));
                    setExpandedVisitors({});
                  }}
                  disabled={page === 0}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <ChevronLeft size={14} />
                  Previous
                </button>

                <span className="px-2 text-xs tabular-nums text-zinc-400">
                  {page + 1} / {totalPages}
                </span>

                <button
                  onClick={() => {
                    setPage((current) => Math.min(totalPages - 1, current + 1));
                    setExpandedVisitors({});
                  }}
                  disabled={page >= totalPages - 1}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-30"
                >
                  Next
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Footer */}
      <div className="flex flex-col justify-between gap-2 border-t border-white/10 pt-5 text-xs text-zinc-500 sm:flex-row">
        <p>ELJAY STUDIO · View History</p>
        <p>Anonymous visitor activity retrieved from Supabase.</p>
      </div>

      {/* Clear History Confirmation */}
      <ClearHistoryModal
        open={showClearConfirmation}
        onClose={() => {
          if (clearingHistory) return;

          setShowClearConfirmation(false);
          setClearHistoryError("");
        }}
        onConfirm={handleClearHistory}
        clearing={clearingHistory}
        error={clearHistoryError}
      />

      {/* Visitor Details Modal */}
      <VisitorDetailsModal
        visitorId={selectedVisitorId}
        identity={visitorIdentities[selectedVisitorId] || null}
        details={visitorDetails}
        loading={detailsLoading}
        error={detailsError}
        onClose={closeVisitorDetails}
        onRefresh={refreshVisitorDetails}
        refreshing={detailsRefreshing}
      />
    </div>
  );
}
