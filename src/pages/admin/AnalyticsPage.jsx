import { useEffect, useMemo, useState } from "react";
import {
  FolderKanban,
  Code2,
  Award,
  BriefcaseBusiness,
  GraduationCap,
  MessageSquare,
  Images,
  RefreshCw,
  LoaderCircle,
  BarChart3,
  CheckCircle2,
  Clock,
  Inbox,
  Eye,
  Users,
  Activity,
  Monitor,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

const PORTFOLIO_SECTIONS = [
  { id: "profile", label: "Profile" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certificates", label: "Certificates" },
  { id: "contact", label: "Contact" },
];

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

function SectionCard({ title, description, children, action }) {
  return (
    <section className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/10 px-5 py-4">
        <div>
          <h2 className="font-semibold text-white">{title}</h2>
          <p className="mt-1 text-xs text-zinc-500">{description}</p>
        </div>
        {action}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function EmptyState({ message }) {
  return (
    <div className="flex min-h-[180px] flex-col items-center justify-center text-center">
      <BarChart3 size={28} className="mb-3 text-zinc-600" />
      <p className="text-sm text-zinc-400">{message}</p>
    </div>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      <div className="flex h-52 items-end gap-2 sm:gap-4">
        {data.map((item) => (
          <div
            key={item.label}
            className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-2"
          >
            <span className="text-xs tabular-nums text-zinc-400">
              {item.value}
            </span>

            <div className="flex h-full w-full items-end justify-center">
              <div
                title={`${item.value} messages`}
                className="w-full max-w-10 rounded-t-md bg-white/80 transition-all hover:bg-white"
                style={{
                  height: `${Math.max(
                    (item.value / max) * 100,
                    item.value > 0 ? 4 : 0
                  )}%`,
                }}
              />
            </div>

            <span className="text-[10px] text-zinc-500 sm:text-xs">
              {item.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function DistributionBar({ items }) {
  const total = items.reduce((sum, item) => sum + item.value, 0);

  if (total === 0) {
    return <EmptyState message="No content records available yet." />;
  }

  return (
    <div className="space-y-5">
      <div className="flex h-3 overflow-hidden rounded-full bg-white/5">
        {items.map(
          (item) =>
            item.value > 0 && (
              <div
                key={item.label}
                title={`${item.label}: ${item.value}`}
                style={{ width: `${(item.value / total) * 100}%` }}
                className={item.color}
              />
            )
        )}
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <div
            key={item.label}
            className="flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-2">
              <span className={`h-2.5 w-2.5 rounded-sm ${item.color}`} />
              <span className="text-sm text-zinc-400">{item.label}</span>
            </div>

            <span className="text-sm font-medium tabular-nums text-white">
              {item.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getInitials(name) {
  if (!name) return "AV";

  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function VisitorAvatar({ identity, displayName }) {
  const [imageError, setImageError] = useState(false);

  useEffect(() => {
    setImageError(false);
  }, [identity?.avatar_url]);

  if (identity?.avatar_url && !imageError) {
    return (
      <img
        src={identity.avatar_url}
        alt={displayName}
        onError={() => setImageError(true)}
        referrerPolicy="no-referrer"
        className="h-10 w-10 shrink-0 rounded-full border border-white/10 bg-white/5 object-cover"
      />
    );
  }

  return (
    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-xs font-semibold text-zinc-300">
      {getInitials(displayName)}
    </div>
  );
}

export default function AnalyticsPage() {
  const [data, setData] = useState({
    projects: [],
    skills: [],
    certificates: [],
    experiences: [],
    education: [],
    messages: [],
    media: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [traffic, setTraffic] = useState({
    totalViews: 0,
    uniqueVisitors: 0,
    totalSessions: 0,
    liveVisitors: 0,
    recentActivity: [],
    lastUpdated: null,
  });

  const [trafficError, setTrafficError] = useState("");

  const [sectionVisits, setSectionVisits] = useState(
    PORTFOLIO_SECTIONS.map((section) => ({
      ...section,
      visits: 0,
    }))
  );

  const [sectionVisitsError, setSectionVisitsError] = useState("");

  useEffect(() => {
    fetchAnalytics();

    const interval = window.setInterval(() => {
      fetchLiveVisitors();
    }, 15000);

    return () => window.clearInterval(interval);
  }, []);

  // ---------------------------------------------
  // LIVE VISITORS + GOOGLE IDENTITIES
  // ---------------------------------------------

  async function fetchLiveVisitors() {
    const cutoff = new Date(Date.now() - 90 * 1000).toISOString();

    const { data: heartbeats, error: heartbeatError } = await supabase
      .from("portfolio_events")
      .select("visitor_id, session_id, page_path, device_type, created_at")
      .eq("event_name", "session_heartbeat")
      .gte("created_at", cutoff)
      .order("created_at", { ascending: false });

    if (heartbeatError) {
      setTrafficError(heartbeatError.message);
      return;
    }

    // Keep only the latest heartbeat per session.
    const latestBySession = new Map();

    (heartbeats || []).forEach((event) => {
      const key = event.session_id || event.visitor_id;

      if (key && !latestBySession.has(key)) {
        latestBySession.set(key, event);
      }
    });

    const activeSessions = Array.from(latestBySession.values());

    const visitorIds = [
      ...new Set(
        activeSessions.map((visitor) => visitor.visitor_id).filter(Boolean)
      ),
    ];

    // Match active visitor IDs with Google identity records.
    let identityByVisitor = new Map();

    if (visitorIds.length > 0) {
      const { data: identities, error: identityError } = await supabase
        .from("visitor_identities")
        .select("visitor_id, display_name, avatar_url, updated_at")
        .in("visitor_id", visitorIds)
        .order("updated_at", { ascending: false });

      if (identityError) {
        console.warn(
          "[Analytics] Unable to load visitor identities:",
          identityError.message
        );
      } else {
        (identities || []).forEach((identity) => {
          if (
            identity.visitor_id &&
            !identityByVisitor.has(identity.visitor_id)
          ) {
            identityByVisitor.set(identity.visitor_id, identity);
          }
        });
      }
    }

    const recentActivity = activeSessions.slice(0, 8).map((visitor) => ({
      ...visitor,
      identity: identityByVisitor.get(visitor.visitor_id) || null,
    }));

    setTraffic((current) => ({
      ...current,
      liveVisitors: latestBySession.size,
      recentActivity,
      lastUpdated: new Date().toISOString(),
    }));

    setTrafficError("");
  }

  // ---------------------------------------------
  // TRAFFIC SUMMARY
  // ---------------------------------------------

  async function fetchTrafficSummary() {
    setTrafficError("");

    const { count: totalViews, error: viewsError } = await supabase
      .from("portfolio_events")
      .select("id", { count: "exact", head: true })
      .eq("event_name", "page_view");

    if (viewsError) {
      setTrafficError(viewsError.message);
      return;
    }

    const identifiers = [];
    const pageSize = 1000;
    let offset = 0;

    while (true) {
      const { data: batch, error: identifiersError } = await supabase
        .from("portfolio_events")
        .select("visitor_id, session_id")
        .not("visitor_id", "is", null)
        .range(offset, offset + pageSize - 1);

      if (identifiersError) {
        setTrafficError(identifiersError.message);
        return;
      }

      identifiers.push(...(batch || []));

      if (!batch || batch.length < pageSize) break;

      offset += pageSize;
    }

    const uniqueVisitors = new Set(
      identifiers.map((item) => item.visitor_id).filter(Boolean)
    ).size;

    const totalSessions = new Set(
      identifiers.map((item) => item.session_id).filter(Boolean)
    ).size;

    setTraffic((current) => ({
      ...current,
      totalViews: totalViews || 0,
      uniqueVisitors,
      totalSessions,
    }));

    await fetchLiveVisitors();
  }

  // ---------------------------------------------
  // SECTION VISITS
  // ---------------------------------------------

  async function fetchSectionVisits() {
    setSectionVisitsError("");

    const counts = Object.fromEntries(
      PORTFOLIO_SECTIONS.map((section) => [section.id, 0])
    );

    const pageSize = 1000;
    let offset = 0;

    while (true) {
      const { data: events, error: queryError } = await supabase
        .from("portfolio_events")
        .select("metadata")
        .eq("event_name", "section_view")
        .range(offset, offset + pageSize - 1);

      if (queryError) {
        setSectionVisitsError(queryError.message);
        return;
      }

      (events || []).forEach((event) => {
        const section = event.metadata?.section;

        if (section && Object.prototype.hasOwnProperty.call(counts, section)) {
          counts[section] += 1;
        }
      });

      if (!events || events.length < pageSize) break;

      offset += pageSize;
    }

    const results = PORTFOLIO_SECTIONS.map((section) => ({
      ...section,
      visits: counts[section.id],
    }));

    results.sort((a, b) => b.visits - a.visits);

    setSectionVisits(results);
  }

  // ---------------------------------------------
  // FETCH ALL ANALYTICS
  // ---------------------------------------------

  async function fetchAnalytics() {
    setLoading(true);
    setError("");

    const tables = [
      ["projects", "projects"],
      ["skills", "skills"],
      ["certificates", "certificates"],
      ["experiences", "experiences"],
      ["education", "education"],
      ["messages", "messages"],
      ["media_assets", "media"],
    ];

    const results = await Promise.all(
      tables.map(async ([table, key]) => {
        const { data: records, error: queryError } = await supabase
          .from(table)
          .select("*");

        return {
          key,
          records: records || [],
          error: queryError,
        };
      })
    );

    const failed = results.filter((result) => result.error);

    if (failed.length > 0) {
      setError(
        `Unable to load: ${failed.map((item) => item.key).join(", ")}. ${
          failed[0].error.message
        }`
      );
    }

    const nextData = {
      projects: [],
      skills: [],
      certificates: [],
      experiences: [],
      education: [],
      messages: [],
      media: [],
    };

    results.forEach(({ key, records }) => {
      nextData[key] = records;
    });

    setData(nextData);
    setLoading(false);

    await Promise.all([fetchTrafficSummary(), fetchSectionVisits()]);
  }

  // ---------------------------------------------
  // MAIN STATISTICS
  // ---------------------------------------------

  const stats = useMemo(() => {
    const publishedProjects = data.projects.filter(
      (item) => item.status === "published"
    ).length;

    const publishedCertificates = data.certificates.filter(
      (item) => item.status === "published"
    ).length;

    const publishedExperiences = data.experiences.filter(
      (item) => item.status === "published"
    ).length;

    const publishedEducation = data.education.filter(
      (item) => item.status === "published"
    ).length;

    const unreadMessages = data.messages.filter(
      (item) => item.status === "unread"
    ).length;

    const repliedMessages = data.messages.filter(
      (item) => item.status === "replied"
    ).length;

    const publishedContent =
      publishedProjects +
      publishedCertificates +
      publishedExperiences +
      publishedEducation;

    const totalContent =
      data.projects.length +
      data.certificates.length +
      data.experiences.length +
      data.education.length;

    return {
      publishedProjects,
      publishedCertificates,
      publishedExperiences,
      publishedEducation,
      unreadMessages,
      repliedMessages,
      publishedContent,
      totalContent,
      draftContent: Math.max(totalContent - publishedContent, 0),
    };
  }, [data]);

  // ---------------------------------------------
  // MESSAGE TRENDS
  // ---------------------------------------------

  const messageTrends = useMemo(() => {
    const now = new Date();

    const months = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);

      return {
        year: date.getFullYear(),
        month: date.getMonth(),
        label: MONTHS[date.getMonth()],
        value: 0,
      };
    });

    data.messages.forEach((message) => {
      if (!message.created_at) return;

      const date = new Date(message.created_at);

      const month = months.find(
        (item) =>
          item.year === date.getFullYear() && item.month === date.getMonth()
      );

      if (month) month.value += 1;
    });

    return months;
  }, [data.messages]);

  const contentDistribution = [
    {
      label: "Projects",
      value: data.projects.length,
      color: "bg-blue-400",
    },
    {
      label: "Skills",
      value: data.skills.length,
      color: "bg-violet-400",
    },
    {
      label: "Experience",
      value: data.experiences.length,
      color: "bg-emerald-400",
    },
    {
      label: "Education",
      value: data.education.length,
      color: "bg-amber-400",
    },
    {
      label: "Certificates",
      value: data.certificates.length,
      color: "bg-pink-400",
    },
  ];

  const recentMessages = useMemo(() => {
    return [...data.messages]
      .sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
      .slice(0, 5);
  }, [data.messages]);

  const publishedPercentage =
    stats.totalContent > 0
      ? Math.round((stats.publishedContent / stats.totalContent) * 100)
      : 0;

  const totalSectionVisits = sectionVisits.reduce(
    (total, section) => total + section.visits,
    0
  );

  const mostVisitedSection = sectionVisits.find(
    (section) => section.visits > 0
  );

  const archivedMessages = data.messages.filter(
    (item) => item.status === "archived"
  ).length;

  const readMessages = data.messages.filter(
    (item) => item.status === "read"
  ).length;

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-sm text-zinc-400">
        <LoaderCircle size={20} className="animate-spin" />
        Loading analytics...
      </div>
    );
  }

  return (
    <div className="space-y-7 text-white">
      {/* HEADER */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Workspace / Insights
          </p>

          <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>

          <p className="mt-1 text-sm text-zinc-400">
            Monitor your portfolio content and incoming inquiries.
          </p>
        </div>

        <button
          onClick={fetchAnalytics}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5"
        >
          <RefreshCw size={16} />
          Refresh Data
        </button>
      </div>

      {/* WEBSITE TRAFFIC */}
      <SectionCard
        title="Website Traffic"
        description="Live activity and visitor statistics from your public portfolio."
        action={
          <button
            onClick={fetchTrafficSummary}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5"
          >
            <RefreshCw size={14} />
            Refresh Traffic
          </button>
        }
      >
        {trafficError && (
          <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            Unable to load website traffic: {trafficError}
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Live Sessions"
            value={traffic.liveVisitors}
            icon={Activity}
            description="Active sessions in the last 90 seconds"
          />

          <StatCard
            label="Total Views"
            value={traffic.totalViews.toLocaleString()}
            icon={Eye}
            description="Recorded page-view events"
          />

          <StatCard
            label="Unique Visitors"
            value={traffic.uniqueVisitors.toLocaleString()}
            icon={Users}
            description="Distinct browser visitor IDs"
          />

          <StatCard
            label="Total Sessions"
            value={traffic.totalSessions.toLocaleString()}
            icon={Monitor}
            description="Distinct session IDs"
          />
        </div>

        {/* LIVE ACTIVITY */}
        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-medium text-white">Live Activity</h3>
              <p className="mt-1 text-xs text-zinc-500">
                Active sessions with their visitor identity and current
                activity.
              </p>
            </div>

            <span className="inline-flex items-center gap-2 text-xs text-zinc-500">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
              Updates every 15 seconds
            </span>
          </div>

          {traffic.recentActivity.length === 0 ? (
            <EmptyState message="No active visitors detected. Open the public portfolio in another tab to test live tracking." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left text-sm">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-zinc-500">
                    <th className="pb-3 pr-4 font-medium">Visitor</th>
                    <th className="pb-3 pr-4 font-medium">Page</th>
                    <th className="pb-3 pr-4 font-medium">Device</th>
                    <th className="pb-3 font-medium">Last heartbeat</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-white/5">
                  {traffic.recentActivity.map((visitor) => {
                    const identity = visitor.identity;
                    const displayName =
                      identity?.display_name || "Anonymous Visitor";

                    return (
                      <tr
                        key={visitor.session_id || visitor.visitor_id}
                        className="transition hover:bg-white/[0.02]"
                      >
                        {/* VISITOR */}
                        <td className="py-4 pr-4">
                          <div className="flex min-w-0 items-center gap-3">
                            <VisitorAvatar
                              identity={identity}
                              displayName={displayName}
                            />

                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="truncate text-sm font-medium text-white">
                                  {displayName}
                                </p>

                                {identity && (
                                  <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium text-emerald-400">
                                    Google
                                  </span>
                                )}
                              </div>

                              <p className="mt-1 font-mono text-[10px] text-zinc-500">
                                {(visitor.visitor_id || "Unknown").slice(0, 8)}…
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* PAGE */}
                        <td className="py-4 pr-4">
                          <span className="rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-xs text-zinc-300">
                            {visitor.page_path || "/"}
                          </span>
                        </td>

                        {/* DEVICE */}
                        <td className="py-4 pr-4">
                          <span className="capitalize text-zinc-400">
                            {visitor.device_type || "Unknown"}
                          </span>
                        </td>

                        {/* LAST HEARTBEAT */}
                        <td className="py-4">
                          <div className="flex items-center gap-2">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />

                            <span className="text-xs text-zinc-400">
                              {visitor.created_at
                                ? new Date(
                                    visitor.created_at
                                  ).toLocaleTimeString()
                                : "Unknown"}
                            </span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {traffic.lastUpdated && (
            <p className="mt-3 text-right text-[11px] text-zinc-600">
              Last updated: {new Date(traffic.lastUpdated).toLocaleTimeString()}
            </p>
          )}
        </div>
      </SectionCard>

      {/* MOST VISITED SECTIONS */}
      <SectionCard
        title="Most Visited Sections"
        description="Discover which portfolio sections visitors explore the most."
        action={
          <button
            onClick={fetchSectionVisits}
            className="inline-flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-zinc-300 transition hover:bg-white/5"
          >
            <RefreshCw size={14} />
            Refresh Sections
          </button>
        }
      >
        {sectionVisitsError && (
          <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400">
            Unable to load section visits: {sectionVisitsError}
          </div>
        )}

        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs text-zinc-500">Total Section Visits</p>
            <p className="mt-2 text-3xl font-semibold text-white">
              {totalSectionVisits.toLocaleString()}
            </p>
          </div>

          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
            <p className="text-xs text-zinc-500">Most Visited Section</p>
            <p className="mt-2 text-xl font-semibold text-white">
              {mostVisitedSection?.label || "No visits yet"}
            </p>

            {mostVisitedSection && (
              <p className="mt-1 text-xs text-zinc-500">
                {mostVisitedSection.visits.toLocaleString()} visits
              </p>
            )}
          </div>
        </div>

        {totalSectionVisits === 0 ? (
          <EmptyState message="No section visits recorded yet. Explore your public portfolio to generate analytics." />
        ) : (
          <div className="space-y-5">
            {sectionVisits.map((section, index) => {
              const percentage =
                totalSectionVisits > 0
                  ? (section.visits / totalSectionVisits) * 100
                  : 0;

              return (
                <div key={section.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-xs font-medium text-zinc-400">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <span className="truncate text-sm font-medium text-white">
                        {section.label}
                      </span>
                    </div>

                    <div className="shrink-0 text-right">
                      <span className="text-sm font-semibold tabular-nums text-white">
                        {section.visits.toLocaleString()}
                      </span>
                      <span className="ml-2 text-xs tabular-nums text-zinc-500">
                        {percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white/5">
                    <div
                      className="h-full rounded-full bg-white/80 transition-all duration-500"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </SectionCard>

      {error && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
          <p className="mt-1 text-xs text-red-300/70">
            Some analytics may be incomplete. Check your table permissions and
            schema.
          </p>
        </div>
      )}

      {/* MAIN STATS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Projects"
          value={data.projects.length}
          icon={FolderKanban}
          description={`${stats.publishedProjects} published`}
        />

        <StatCard
          label="Total Skills"
          value={data.skills.length}
          icon={Code2}
          description="Skills in your library"
        />

        <StatCard
          label="Certificates"
          value={data.certificates.length}
          icon={Award}
          description={`${stats.publishedCertificates} published`}
        />

        <StatCard
          label="Total Messages"
          value={data.messages.length}
          icon={MessageSquare}
          description={`${stats.unreadMessages} unread inquiries`}
        />
      </div>

      {/* SECONDARY STATS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Experiences"
          value={data.experiences.length}
          icon={BriefcaseBusiness}
          description={`${stats.publishedExperiences} published`}
        />

        <StatCard
          label="Education"
          value={data.education.length}
          icon={GraduationCap}
          description={`${stats.publishedEducation} published`}
        />

        <StatCard
          label="Media Assets"
          value={data.media.length}
          icon={Images}
          description="Files in media library records"
        />

        <StatCard
          label="Replied Messages"
          value={stats.repliedMessages}
          icon={CheckCircle2}
          description="Marked as replied"
        />
      </div>

      {/* CHARTS */}
      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Message Activity"
          description="Incoming messages over the last six calendar months."
        >
          <BarChart data={messageTrends} />
          <p className="mt-4 text-xs text-zinc-500">
            Based on message creation timestamps in Supabase.
          </p>
        </SectionCard>

        <SectionCard
          title="Content Distribution"
          description="Number of records across your portfolio sections."
        >
          <DistributionBar items={contentDistribution} />
        </SectionCard>
      </div>

      {/* PUBLISHING OVERVIEW */}
      <div className="grid gap-5 xl:grid-cols-2">
        <SectionCard
          title="Publishing Overview"
          description="Published content compared with all content records."
        >
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-4xl font-semibold text-white">
                {publishedPercentage}%
              </p>
              <p className="mt-1 text-sm text-zinc-500">
                Overall published content
              </p>
            </div>

            <div className="text-right">
              <p className="text-sm text-zinc-300">
                {stats.publishedContent} / {stats.totalContent}
              </p>
              <p className="text-xs text-zinc-500">Published records</p>
            </div>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-white/5">
            <div
              className="h-full rounded-full bg-emerald-400 transition-all"
              style={{ width: `${publishedPercentage}%` }}
            />
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-emerald-400">
                <CheckCircle2 size={16} />
                <span className="text-xs">Published</span>
              </div>
              <p className="mt-2 text-2xl font-semibold">
                {stats.publishedContent}
              </p>
            </div>

            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <div className="flex items-center gap-2 text-amber-400">
                <Clock size={16} />
                <span className="text-xs">Not Published</span>
              </div>
              <p className="mt-2 text-2xl font-semibold">
                {stats.draftContent}
              </p>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="Message Overview"
          description="Current status of received portfolio inquiries."
        >
          <div className="space-y-5">
            {[
              {
                label: "Unread",
                value: stats.unreadMessages,
                color: "bg-blue-400",
              },
              {
                label: "Replied",
                value: stats.repliedMessages,
                color: "bg-emerald-400",
              },
              {
                label: "Archived",
                value: archivedMessages,
                color: "bg-amber-400",
              },
              {
                label: "Read",
                value: readMessages,
                color: "bg-zinc-400",
              },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-sm text-zinc-400">{item.label}</span>
                  <span className="text-sm font-medium text-white">
                    {item.value}
                  </span>
                </div>

                <div className="h-2 overflow-hidden rounded-full bg-white/5">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{
                      width: `${
                        data.messages.length > 0
                          ? (item.value / data.messages.length) * 100
                          : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>

      {/* RECENT MESSAGES */}
      <SectionCard
        title="Recent Messages"
        description="The latest inquiries received through your portfolio."
      >
        {recentMessages.length === 0 ? (
          <EmptyState message="No messages received yet." />
        ) : (
          <div className="divide-y divide-white/5">
            {recentMessages.map((message) => (
              <div
                key={message.id}
                className="flex flex-col justify-between gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04]">
                    <Inbox size={17} className="text-zinc-400" />
                  </div>

                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {message.sender_name || "Unknown sender"}
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {message.subject || "(No subject)"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-13 sm:pl-0">
                  <span className="text-xs text-zinc-500">
                    {formatDate(message.created_at)}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-1 text-xs capitalize ${
                      message.status === "unread"
                        ? "bg-blue-500/10 text-blue-400"
                        : message.status === "replied"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : message.status === "archived"
                        ? "bg-amber-500/10 text-amber-400"
                        : "bg-zinc-500/10 text-zinc-400"
                    }`}
                  >
                    {message.status || "read"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>

      {/* FOOTER */}
      <div className="flex flex-col justify-between gap-2 border-t border-white/10 pt-5 text-xs text-zinc-500 sm:flex-row">
        <p>ELJAY STUDIO · Analytics</p>
        <p>Data is retrieved directly from your Supabase database.</p>
      </div>
    </div>
  );
}
