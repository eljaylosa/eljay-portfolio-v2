import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  Activity,
  ArrowUpRight,
  Award,
  BarChart3,
  BriefcaseBusiness,
  ChevronDown,
  GraduationCap,
  History,
  FolderKanban,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserRound,
  X,
  Image,
  Code2,
  Music2,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

const navigation = [
  {
    label: "WORKSPACE",
    items: [
      { name: "Overview", path: "/admin", icon: LayoutDashboard, end: true },
      { name: "Analytics", path: "/admin/analytics", icon: BarChart3 },
      { name: "View History", path: "/admin/view-history", icon: History },
    ],
  },
  {
    label: "PORTFOLIO",
    items: [
      { name: "Projects", path: "/admin/projects", icon: FolderKanban },
      { name: "Profile", path: "/admin/profile", icon: UserRound },
      { name: "Skills", path: "/admin/skills", icon: Code2 },
      {
        name: "Experience",
        path: "/admin/experience",
        icon: BriefcaseBusiness,
      },
      { name: "Education", path: "/admin/education", icon: GraduationCap },
      { name: "Certificates", path: "/admin/certificates", icon: Award },
    ],
  },
  {
    label: "CONTENT",
    items: [
      { name: "Media library", path: "/admin/media", icon: Image },
      {
        name: "Music Library",
        path: "/admin/music",
        icon: Music2,
      },
      { name: "Messages", path: "/admin/messages", icon: MessageSquare },
    ],
  },
  {
    label: "SYSTEM",
    items: [
      { name: "Activity logs", path: "/admin/activity", icon: Activity },
      { name: "Settings", path: "/admin/settings", icon: Settings },
    ],
  },
];

export default function AdminLayout() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const currentPage =
    navigation
      .flatMap((group) => group.items)
      .find((item) =>
        item.end
          ? location.pathname === item.path
          : location.pathname.startsWith(item.path)
      )?.name ?? "Workspace";

  async function handleLogout() {
    setLoggingOut(true);

    try {
      await signOut();
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error.message);
      setLoggingOut(false);
    }
  }

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={closeMobileMenu}
          className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-[260px] flex-col border-r border-white/[0.07] bg-[#0c0c0f] transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-[76px] items-center justify-between border-b border-white/[0.07] px-6">
          <div>
            <h1 className="text-sm font-bold tracking-[0.2em]">
              ELJAY <span className="text-zinc-500">STUDIO</span>
            </h1>
            <p className="mt-1 text-[10px] uppercase tracking-[0.2em] text-zinc-600">
              Creative workspace
            </p>
          </div>

          <button
            type="button"
            onClick={closeMobileMenu}
            className="rounded-lg p-2 text-zinc-500 hover:bg-white/5 hover:text-white lg:hidden"
          >
            <X size={18} />
          </button>
        </div>

        <div className="border-b border-white/[0.07] px-5 py-5">
          <div className="flex items-center gap-3 rounded-xl border border-white/[0.06] bg-white/[0.025] p-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-black">
              <ShieldCheck size={18} />
            </div>

            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-white">Administrator</p>
              <p className="mt-1 truncate text-[11px] text-zinc-500">
                {user?.email}
              </p>
            </div>

            <ChevronDown size={14} className="text-zinc-600" />
          </div>
        </div>

        <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-6">
          {navigation.map((group) => (
            <div key={group.label}>
              <p className="mb-3 px-3 text-[10px] font-semibold tracking-[0.2em] text-zinc-600">
                {group.label}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      end={item.end}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `group flex items-center gap-3 rounded-lg px-3 py-2.5 text-[13px] transition ${
                          isActive
                            ? "bg-white text-black font-semibold"
                            : "text-zinc-500 hover:bg-white/[0.05] hover:text-white"
                        }`
                      }
                    >
                      <Icon size={16} />
                      <span>{item.name}</span>

                      {item.name === "Messages" && (
                        <span className="ml-auto h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="border-t border-white/[0.07] p-4">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="mb-2 flex items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-500 transition hover:bg-white/[0.05] hover:text-white"
          >
            <ArrowUpRight size={16} />
            View live portfolio
          </a>

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-xs text-zinc-500 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
          >
            <LogOut size={16} />
            {loggingOut ? "Signing out..." : "Sign out"}
          </button>

          <p className="mt-4 px-3 text-[10px] text-zinc-700">
            ELJAY STUDIO · ADMIN
          </p>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[260px]">
        <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/[0.07] bg-[#09090b]/90 px-5 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-zinc-400 hover:bg-white/5 hover:text-white lg:hidden"
            >
              <Menu size={20} />
            </button>

            <div>
              <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-600">
                ELJAY STUDIO / ADMIN
              </p>
              <h2 className="mt-1 text-sm font-medium text-zinc-200">
                {currentPage}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-white/[0.07] px-3 py-1.5 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span className="text-[10px] text-zinc-400">
                Workspace active
              </span>
            </div>

            <div className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-xs font-semibold">
              {user?.email?.charAt(0).toUpperCase() ?? "A"}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1500px] p-5 md:p-8 xl:p-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
