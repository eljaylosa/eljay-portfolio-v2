import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  ArrowUpRight,
  Award,
  BriefcaseBusiness,
  FolderKanban,
  MessageSquare,
  Plus,
  RefreshCw,
  Sparkles,
  Zap,
} from "lucide-react";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../contexts/AuthContext";

const initialStats = {
  projects: 0,
  messages: 0,
  skills: 0,
  certificates: 0,
};

function StatCard({ label, value, icon: Icon, description, href }) {
  return (
    <Link
      to={href}
      className="group rounded-xl border border-white/[0.07] bg-[#0c0c0f] p-5 transition hover:border-white/20"
    >
      <div className="flex items-start justify-between">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/[0.07] bg-white/[0.03] text-zinc-400">
          <Icon size={17} />
        </div>

        <ArrowUpRight
          size={16}
          className="text-zinc-700 transition group-hover:text-white"
        />
      </div>

      <p className="mt-6 text-3xl font-semibold tracking-tight">{value}</p>

      <p className="mt-1 text-sm text-zinc-400">{label}</p>
      <p className="mt-3 text-[11px] text-zinc-600">{description}</p>
    </Link>
  );
}

function formatDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default function AdminDashboard() {
  const { user } = useAuth();

  const [stats, setStats] = useState(initialStats);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    try {
      const [
        projectsResult,
        messagesResult,
        skillsResult,
        certificatesResult,
        activityResult,
      ] = await Promise.all([
        supabase.from("projects").select("*", { count: "exact", head: true }),
        supabase
          .from("messages")
          .select("*", { count: "exact", head: true })
          .eq("status", "unread"),
        supabase.from("skills").select("*", { count: "exact", head: true }),
        supabase
          .from("certificates")
          .select("*", { count: "exact", head: true }),
        supabase
          .from("activity_logs")
          .select("id, action, entity_type, details, created_at")
          .order("created_at", { ascending: false })
          .limit(5),
      ]);

      const results = [
        projectsResult,
        messagesResult,
        skillsResult,
        certificatesResult,
        activityResult,
      ];

      const failedResult = results.find((result) => result.error);

      if (failedResult) {
        throw failedResult.error;
      }

      setStats({
        projects: projectsResult.count ?? 0,
        messages: messagesResult.count ?? 0,
        skills: skillsResult.count ?? 0,
        certificates: certificatesResult.count ?? 0,
      });

      setActivities(activityResult.data ?? []);
    } catch (err) {
      console.error("Dashboard loading failed:", err);
      setError(err.message || "Unable to load dashboard information.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  const firstName =
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "Administrator";

  return (
    <div className="space-y-8">
      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <p className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-zinc-600">
            Friday · Your workspace
          </p>

          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">
            Welcome back, {firstName}.
          </h1>

          <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-500">
            Your creative workspace is ready. Here's an overview of your
            portfolio content and recent activity.
          </p>
        </div>

        <button
          type="button"
          onClick={loadDashboard}
          disabled={loading}
          className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/10 px-4 py-2.5 text-xs text-zinc-400 transition hover:border-white/20 hover:text-white disabled:opacity-50"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          Refresh data
        </button>
      </section>

      {/* Quick action */}
      <section className="relative overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-br from-[#17171c] to-[#0c0c0f] p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-white/[0.035] blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div>
            <div className="mb-4 flex items-center gap-2 text-zinc-400">
              <Sparkles size={15} />
              <span className="text-[10px] font-semibold uppercase tracking-[0.2em]">
                Your creative space
              </span>
            </div>

            <h2 className="text-xl font-semibold md:text-2xl">
              Build something worth remembering.
            </h2>

            <p className="mt-2 max-w-lg text-sm leading-6 text-zinc-500">
              Keep your projects, skills, and professional story up to date.
              Your portfolio starts here.
            </p>
          </div>

          <Link
            to="/admin/projects"
            className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg bg-white px-4 py-3 text-xs font-semibold text-black transition hover:bg-zinc-200"
          >
            <Plus size={15} />
            Manage projects
          </Link>
        </div>
      </section>

      {/* Statistics */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-sm font-semibold">Content overview</h2>
            <p className="mt-1 text-xs text-zinc-600">
              Your portfolio at a glance.
            </p>
          </div>

          <span className="text-[10px] uppercase tracking-wider text-zinc-600">
            Live database counts
          </span>
        </div>

        {error && (
          <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/5 p-4 text-xs text-red-400">
            {error}
          </div>
        )}

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Total projects"
            value={loading ? "—" : stats.projects}
            icon={FolderKanban}
            description="Portfolio project records"
            href="/admin/projects"
          />

          <StatCard
            label="Unread messages"
            value={loading ? "—" : stats.messages}
            icon={MessageSquare}
            description="Messages waiting for attention"
            href="/admin/messages"
          />

          <StatCard
            label="Skills"
            value={loading ? "—" : stats.skills}
            icon={Zap}
            description="Skills in your collection"
            href="/admin/skills"
          />

          <StatCard
            label="Certificates"
            value={loading ? "—" : stats.certificates}
            icon={Award}
            description="Professional achievements"
            href="/admin/certificates"
          />
        </div>
      </section>

      {/* Activity and shortcuts */}
      <section className="grid gap-4 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-xl border border-white/[0.07] bg-[#0c0c0f]">
          <div className="flex items-center justify-between border-b border-white/[0.07] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold">Recent activity</h2>
              <p className="mt-1 text-[11px] text-zinc-600">
                Latest recorded workspace actions.
              </p>
            </div>

            <Link
              to="/admin/activity"
              className="text-[11px] text-zinc-500 transition hover:text-white"
            >
              View all
            </Link>
          </div>

          <div className="p-5">
            {loading ? (
              <p className="py-6 text-center text-xs text-zinc-600">
                Loading activity...
              </p>
            ) : activities.length > 0 ? (
              <div className="space-y-5">
                {activities.map((activity) => (
                  <div key={activity.id} className="flex gap-3">
                    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.04] text-zinc-400">
                      <ActivityIcon action={activity.action} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-300">
                        {activity.action || "Workspace activity"}
                      </p>
                      <p className="mt-1 text-[11px] text-zinc-600">
                        {activity.entity_type || "General"}
                      </p>
                    </div>

                    <span className="shrink-0 text-[10px] text-zinc-600">
                      {formatDate(activity.created_at)}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="py-8 text-center">
                <Activity className="mx-auto mb-3 text-zinc-700" size={22} />
                <p className="text-xs text-zinc-500">
                  No activity recorded yet.
                </p>
                <p className="mt-1 text-[11px] text-zinc-700">
                  Your workspace activity will appear here.
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-[#0c0c0f]">
          <div className="border-b border-white/[0.07] px-5 py-4">
            <h2 className="text-sm font-semibold">Quick access</h2>
            <p className="mt-1 text-[11px] text-zinc-600">
              Jump into your workspace.
            </p>
          </div>

          <div className="space-y-1 p-3">
            <QuickLink
              to="/admin/projects"
              icon={FolderKanban}
              title="Projects"
              description="Manage your work and case studies"
            />
            <QuickLink
              to="/admin/profile"
              icon={BriefcaseBusiness}
              title="Profile"
              description="Update your professional information"
            />
            <QuickLink
              to="/admin/messages"
              icon={MessageSquare}
              title="Messages"
              description="Review portfolio inquiries"
            />
            <QuickLink
              to="/admin/media"
              icon={Award}
              title="Media library"
              description="Manage your uploaded assets"
            />
          </div>
        </div>
      </section>

      <footer className="flex flex-col justify-between gap-2 border-t border-white/[0.06] pt-5 text-[10px] text-zinc-700 sm:flex-row">
        <span>ELJAY STUDIO · PERSONAL PORTFOLIO CMS</span>
        <span>Designed for your creative workflow.</span>
      </footer>
    </div>
  );
}

function ActivityIcon({ action }) {
  const value = (action || "").toLowerCase();

  if (value.includes("project")) return <FolderKanban size={15} />;
  if (value.includes("message")) return <MessageSquare size={15} />;
  if (value.includes("certificate")) return <Award size={15} />;

  return <Activity size={15} />;
}

function QuickLink({ to, icon: Icon, title, description }) {
  return (
    <Link
      to={to}
      className="group flex items-center gap-3 rounded-lg p-3 transition hover:bg-white/[0.04]"
    >
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.06] bg-white/[0.025] text-zinc-500 transition group-hover:text-white">
        <Icon size={16} />
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium text-zinc-300">{title}</p>
        <p className="mt-1 truncate text-[10px] text-zinc-600">{description}</p>
      </div>

      <ArrowRight
        size={14}
        className="text-zinc-700 transition group-hover:translate-x-1 group-hover:text-white"
      />
    </Link>
  );
}
