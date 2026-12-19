import { useEffect, useState } from "react";
import { visitorSupabase } from "../../services/visitorSupabase";
import { getCurrentVisitorId } from "../../services/visitorTracking";
import { useExperience } from "../../contexts/ExperienceContext";

const DISMISS_KEY = "eljay-visitor-identity-dismissed";

function getDisplayName(user) {
  const metadata = user?.user_metadata ?? {};

  return (
    metadata.full_name ||
    metadata.name ||
    metadata.user_name ||
    "Portfolio Visitor"
  );
}

function getAvatarUrl(user) {
  const metadata = user?.user_metadata ?? {};

  return metadata.avatar_url || metadata.picture || null;
}

export default function VisitorIdentity() {
  const { activeScreen, introCompleted } = useExperience();

  const [session, setSession] = useState(null);
  const [identity, setIdentity] = useState(null);

  const [isOpen, setIsOpen] = useState(() => {
    try {
      return !localStorage.getItem(DISMISS_KEY);
    } catch {
      return true;
    }
  });

  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [error, setError] = useState("");

  // INITIALIZE ISOLATED VISITOR AUTHENTICATION
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      const {
        data: { session: currentSession },
        error: sessionError,
      } = await visitorSupabase.auth.getSession();

      if (!mounted) return;

      if (sessionError) {
        setError(sessionError.message);
      }

      setSession(currentSession);
      setLoading(false);
    }

    initialize();

    const {
      data: { subscription },
    } = visitorSupabase.auth.onAuthStateChange((_event, newSession) => {
      if (mounted) {
        setSession(newSession);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  // LINK GOOGLE IDENTITY TO THIS BROWSER'S VISITOR ID
  useEffect(() => {
    let active = true;

    async function linkIdentity() {
      if (!session?.user) {
        setIdentity(null);
        return;
      }

      try {
        const visitorId = getCurrentVisitorId();
        const user = session.user;

        const profile = {
          user_id: user.id,
          visitor_id: visitorId,
          display_name: getDisplayName(user),
          avatar_url: getAvatarUrl(user),
        };

        const { data, error: saveError } = await visitorSupabase
          .from("visitor_identities")
          .upsert(profile, {
            onConflict: "user_id,visitor_id",
          })
          .select("id, display_name, avatar_url, visitor_id")
          .single();

        if (saveError) throw saveError;

        if (active) {
          setIdentity(data);
          setError("");
        }
      } catch (linkError) {
        console.error("[Visitor Identity]", linkError);

        if (active) {
          setError(
            linkError.message || "Unable to connect your visitor identity."
          );
        }
      }
    }

    linkIdentity();

    return () => {
      active = false;
    };
  }, [session]);

  // GOOGLE SIGN-IN
  async function handleGoogleSignIn() {
    try {
      setConnecting(true);
      setError("");

      const { error: signInError } = await visitorSupabase.auth.signInWithOAuth(
        {
          provider: "google",
          options: {
            redirectTo: window.location.origin,
            scopes: "openid profile",
            queryParams: {
              prompt: "select_account",
            },
          },
        }
      );

      if (signInError) throw signInError;
    } catch (signInError) {
      console.error("[Visitor Google Sign-In]", signInError);
      setError(signInError.message || "Google sign-in failed.");
      setConnecting(false);
    }
  }

  // DISCONNECT VISITOR IDENTITY
  async function handleDisconnect() {
    try {
      setDisconnecting(true);
      setError("");

      const visitorId = getCurrentVisitorId();
      const userId = session?.user?.id;

      if (userId) {
        const { error: deleteError } = await visitorSupabase
          .from("visitor_identities")
          .delete()
          .eq("user_id", userId)
          .eq("visitor_id", visitorId);

        if (deleteError) throw deleteError;
      }

      const { error: signOutError } = await visitorSupabase.auth.signOut();

      if (signOutError) throw signOutError;

      setIdentity(null);
      setSession(null);
      setIsOpen(false);

      try {
        localStorage.setItem(DISMISS_KEY, "true");
      } catch {
        // Dismissal still works for this render.
      }
    } catch (disconnectError) {
      console.error("[Visitor Identity Disconnect]", disconnectError);

      setError(
        disconnectError.message || "Unable to disconnect your identity."
      );
    } finally {
      setDisconnecting(false);
    }
  }

  // DISMISS PROMPT
  function dismissPrompt() {
    setIsOpen(false);

    try {
      localStorage.setItem(DISMISS_KEY, "true");
    } catch {
      // Dismissal still works for this render.
    }
  }

  // REOPEN PROMPT
  function openPrompt() {
    setIsOpen(true);

    try {
      localStorage.removeItem(DISMISS_KEY);
    } catch {
      // The prompt can still be opened.
    }
  }

  if (loading) return null;

  // SHOW ONLY AFTER INTRO, ON THE MAIN MENU
  if (!introCompleted || activeScreen !== "menu") {
    return null;
  }

  return (
    <div className="relative z-[120] w-fit">
      {!isOpen ? (
        /* COMPACT FOOTER BUTTON */
        <button
          type="button"
          onClick={openPrompt}
          aria-label="Open visitor identity settings"
          className="
            group relative inline-flex min-h-8 max-w-full
            items-center gap-2
            border border-white/[0.08]
            bg-[#071426]/35
            px-2.5 py-2
            text-[8px] font-semibold uppercase tracking-[0.12em]
            text-white/50
            backdrop-blur-md
            transition-all duration-300
            hover:border-cyan-200/20
            hover:bg-[#071426]/55
            hover:text-cyan-100
            sm:tracking-[0.16em]
          "
        >
          <span
            className="
              h-1.5 w-1.5 shrink-0 rounded-full
              bg-cyan-300/70
              shadow-[0_0_7px_rgba(34,211,238,0.6)]
              transition-all duration-300
              group-hover:bg-cyan-200
              group-hover:shadow-[0_0_12px_rgba(34,211,238,0.9)]
            "
          />

          <span className="truncate">
            {identity ? "IDENTITY CONNECTED" : "IDENTIFY VISIT"}
          </span>
        </button>
      ) : (
        /* EXPANDED RESPONSIVE IDENTITY PANEL */
        <div
          className="
            fixed bottom-24 left-3 z-[180]
            w-[min(320px,calc(100vw-1.5rem))]
            max-h-[min(65svh,480px)]
            overflow-y-auto overscroll-contain
            border border-cyan-200/[0.12]
            bg-gradient-to-br
            from-[#0b1d32]/95
            via-[#071426]/95
            to-[#030817]/95
            p-4 sm:p-5
            text-white
            shadow-[0_12px_50px_rgba(0,0,0,0.4),0_0_35px_rgba(34,211,238,0.08)]
            backdrop-blur-2xl
            transition-all duration-500
            [scrollbar-width:thin]
            [scrollbar-color:rgba(34,211,238,0.25)_transparent]
            sm:left-8
            lg:bottom-24 lg:left-14
          "
        >
          {/* AMBIENT LIGHTING */}
          <div
            className="
              pointer-events-none absolute inset-0 -z-10
              bg-[radial-gradient(ellipse_at_top_left,rgba(34,211,238,0.13),transparent_60%)]
            "
          />

          <div
            className="
              pointer-events-none absolute inset-0 -z-10
              bg-[linear-gradient(135deg,rgba(255,255,255,0.035),transparent_45%)]
            "
          />

          {/* TECHNICAL CORNER ACCENTS */}
          <div className="pointer-events-none absolute left-0 top-0 h-5 w-5 border-l border-t border-cyan-300/50" />
          <div className="pointer-events-none absolute right-0 top-0 h-5 w-5 border-r border-t border-cyan-300/30" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-5 w-5 border-b border-l border-cyan-300/30" />
          <div className="pointer-events-none absolute bottom-0 right-0 h-5 w-5 border-b border-r border-cyan-300/50" />

          <div className="relative">
            {/* HEADER */}
            <div className="mb-3 flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-cyan-300/80">
                  ELJAY STUDIO
                </p>

                <h3 className="mt-2 text-sm font-semibold tracking-wide">
                  {identity
                    ? "Your identity is connected"
                    : "Identify your visit?"}
                </h3>
              </div>

              <button
                type="button"
                onClick={dismissPrompt}
                aria-label="Close visitor identity panel"
                className="
                  flex h-8 w-8 shrink-0 items-center justify-center
                  border border-white/10 bg-white/[0.025]
                  text-lg text-white/50
                  transition hover:border-cyan-200/30
                  hover:bg-cyan-300/[0.06] hover:text-white
                "
              >
                ×
              </button>
            </div>

            {/* CONNECTED IDENTITY */}
            {identity ? (
              <div className="space-y-3">
                <div
                  className="
                    flex min-w-0 items-center gap-3
                    border border-cyan-300/15
                    bg-cyan-300/[0.035]
                    p-3 backdrop-blur-md
                  "
                >
                  {identity.avatar_url ? (
                    <img
                      src={identity.avatar_url}
                      alt=""
                      referrerPolicy="no-referrer"
                      className="
                        h-10 w-10 shrink-0 rounded-full
                        border border-cyan-200/30
                        object-cover shadow-[0_0_15px_rgba(34,211,238,0.12)]
                      "
                    />
                  ) : (
                    <div
                      className="
                        flex h-10 w-10 shrink-0 items-center justify-center
                        rounded-full border border-cyan-200/20
                        bg-cyan-300/[0.08] text-sm text-cyan-200
                      "
                    >
                      {identity.display_name?.charAt(0) || "V"}
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-semibold text-white">
                      {identity.display_name}
                    </p>

                    <p className="mt-1 text-[9px] uppercase tracking-wider text-cyan-300">
                      Connected to this browser
                    </p>
                  </div>
                </div>

                <p className="text-[10px] leading-5 text-white/50">
                  Your visitor history can now display your chosen Google
                  profile name and picture.
                </p>

                <button
                  type="button"
                  onClick={handleDisconnect}
                  disabled={disconnecting}
                  className="
                    min-h-11 w-full border border-red-300/20
                    bg-red-400/[0.025] px-4 py-3
                    text-[10px] font-semibold uppercase tracking-[0.18em]
                    text-red-300 transition
                    hover:border-red-300/40 hover:bg-red-400/[0.08]
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  {disconnecting ? "Disconnecting..." : "Disconnect identity"}
                </button>
              </div>
            ) : (
              <>
                {/* ANONYMOUS VISITOR INFORMATION */}
                <p className="text-[11px] leading-6 text-white/60">
                  You can browse anonymously or choose to identify your visit
                  using Google.
                </p>

                <div
                  className="
                    my-3 border border-white/[0.08]
                    bg-white/[0.025]
                    p-3 backdrop-blur-md
                  "
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-cyan-200">
                    What will be saved?
                  </p>

                  <ul className="mt-2 space-y-1.5 text-[10px] leading-5 text-white/55">
                    <li>• Your Google display name</li>
                    <li>• Your Google profile picture</li>
                    <li>• The visitor ID for this browser</li>
                  </ul>

                  <p className="mt-2 text-[10px] leading-5 text-white/40">
                    Your email will not be saved in the visitor identity table.
                    Connecting is optional, and you can disconnect at any time.
                  </p>
                </div>

                {/* GOOGLE SIGN-IN */}
                <button
                  type="button"
                  onClick={handleGoogleSignIn}
                  disabled={connecting}
                  className="
                    group/google relative flex min-h-11 w-full
                    items-center justify-center gap-3
                    overflow-hidden
                    bg-white px-4 py-3
                    text-[10px] font-bold uppercase tracking-[0.15em]
                    text-[#101827]
                    transition-all duration-300
                    hover:bg-cyan-50
                    hover:shadow-[0_0_20px_rgba(34,211,238,0.12)]
                    disabled:cursor-not-allowed disabled:opacity-50
                  "
                >
                  {connecting ? (
                    "Connecting..."
                  ) : (
                    <>
                      <svg
                        viewBox="0 0 48 48"
                        className="h-4 w-4 shrink-0"
                        aria-hidden="true"
                      >
                        <path
                          fill="#EA4335"
                          d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5Z"
                        />

                        <path
                          fill="#4285F4"
                          d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.72 7.18l7.3 5.66c4.26-3.94 7.46-9.76 7.46-17.31Z"
                        />

                        <path
                          fill="#FBBC05"
                          d="M10.54 28.59a14.4 14.4 0 0 1 0-9.18l-7.98-6.19a23.9 23.9 0 0 0 0 21.56l7.98-6.19Z"
                        />

                        <path
                          fill="#34A853"
                          d="M24 48c6.48 0 11.93-2.13 15.9-6.14l-7.3-5.66c-2.02 1.36-4.6 2.16-8.6 2.16-6.26 0-11.57-4.22-13.46-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48Z"
                        />
                      </svg>
                      Continue with Google
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={dismissPrompt}
                  className="
                    mt-2 min-h-10 w-full py-2
                    text-[9px] font-medium uppercase tracking-[0.18em]
                    text-white/40 transition
                    hover:text-cyan-100/80
                  "
                >
                  Continue anonymously
                </button>
              </>
            )}

            {/* ERROR MESSAGE */}
            {error && (
              <p
                role="alert"
                className="
                  mt-3 break-words border border-red-400/20
                  bg-red-400/[0.05] p-3
                  text-[10px] leading-5 text-red-300
                "
              >
                {error}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
