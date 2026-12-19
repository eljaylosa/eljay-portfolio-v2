import { trackPortfolioEvent } from "./visitorTracking";

const ALLOWED_EVENTS = [
  "page_view",
  "project_view",
  "contact_click",
  "resume_download",
  "social_click",
  "outbound_click",
];

export async function trackEvent(eventName, { pagePath, metadata = {} } = {}) {
  if (!ALLOWED_EVENTS.includes(eventName)) {
    console.warn("Unsupported analytics event:", eventName);
    return false;
  }

  return trackPortfolioEvent(
    eventName,
    pagePath || window.location.pathname,
    metadata
  );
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
