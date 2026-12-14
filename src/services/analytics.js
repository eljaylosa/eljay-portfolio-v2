import { supabase } from "./supabase";

const VISITOR_KEY = "eljay_analytics_visitor";
const SESSION_KEY = "eljay_analytics_session";

const ALLOWED_EVENTS = [
  "page_view",
  "project_view",
  "contact_click",
  "resume_download",
  "social_click",
  "outbound_click",
];

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function getVisitorId() {
  let visitorId = localStorage.getItem(VISITOR_KEY);

  if (!visitorId) {
    visitorId = createId();
    localStorage.setItem(VISITOR_KEY, visitorId);
  }

  return visitorId;
}

function getSessionId() {
  let sessionId = sessionStorage.getItem(SESSION_KEY);

  if (!sessionId) {
    sessionId = createId();
    sessionStorage.setItem(SESSION_KEY, sessionId);
  }

  return sessionId;
}

function getDeviceType() {
  const width = window.innerWidth;

  if (width < 768) return "mobile";
  if (width < 1024) return "tablet";

  return "desktop";
}

function getReferrer() {
  if (!document.referrer) return null;

  try {
    return new URL(document.referrer).origin;
  } catch {
    return null;
  }
}

export async function trackEvent(eventName, { pagePath, metadata = {} } = {}) {
  if (!ALLOWED_EVENTS.includes(eventName)) {
    console.warn("Unsupported analytics event:", eventName);
    return;
  }

  try {
    const { error } = await supabase.from("portfolio_events").insert({
      event_name: eventName,
      page_path: pagePath || window.location.pathname,
      visitor_id: getVisitorId(),
      session_id: getSessionId(),
      referrer: getReferrer(),
      device_type: getDeviceType(),
      metadata,
    });

    if (error) {
      console.warn("Analytics event could not be recorded:", error.message);
    }
  } catch (error) {
    console.warn("Analytics tracking error:", error);
  }
}

export function trackPageView(path) {
  return trackEvent("page_view", {
    pagePath: path,
    metadata: {
      title: document.title,
    },
  });
}

export function trackProjectView(project) {
  return trackEvent("project_view", {
    metadata: {
      project_id: project?.id || null,
      project_title: project?.title || "Unknown project",
      project_slug: project?.slug || null,
    },
  });
}
