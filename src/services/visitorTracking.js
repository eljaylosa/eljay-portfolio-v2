import { supabase } from "./supabase";

const HEARTBEAT_INTERVAL = 30_000;

const VISITOR_STORAGE_KEY = "eljay-visitor-id";
const VISITOR_COOKIE_KEY = "eljay_visitor_id";
const SESSION_STORAGE_KEY = "eljay-session-id";

let fallbackVisitorId = null;
let fallbackSessionId = null;

let lastPageView = {
  path: null,
  timestamp: 0,
};

function generateId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

// ---------------------------------------------
// COOKIE BACKUP FOR VISITOR ID
// ---------------------------------------------

function getCookie(name) {
  try {
    const cookies = document.cookie.split(";");

    for (const cookie of cookies) {
      const [key, ...value] = cookie.trim().split("=");

      if (key === name) {
        return decodeURIComponent(value.join("="));
      }
    }
  } catch (error) {
    console.warn("[Visitor Tracking] Cookie read unavailable:", error);
  }

  return null;
}

function setCookie(name, value) {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : "";

    document.cookie =
      `${name}=${encodeURIComponent(value)}` +
      "; Max-Age=31536000" +
      "; Path=/" +
      "; SameSite=Lax" +
      secure;

    return getCookie(name) === value;
  } catch (error) {
    console.warn("[Visitor Tracking] Cookie write unavailable:", error);
    return false;
  }
}

// ---------------------------------------------
// VISITOR ID
// ---------------------------------------------

function getVisitorId() {
  // 1. Try localStorage first.
  try {
    const existingId = window.localStorage.getItem(VISITOR_STORAGE_KEY);

    if (existingId) {
      // Keep the backup cookie synchronized.
      setCookie(VISITOR_COOKIE_KEY, existingId);
      fallbackVisitorId = existingId;

      return existingId;
    }
  } catch (error) {
    console.warn("[Visitor Tracking] localStorage unavailable:", error);
  }

  // 2. Try recovering the ID from the backup cookie.
  const cookieId = getCookie(VISITOR_COOKIE_KEY);

  if (cookieId) {
    try {
      window.localStorage.setItem(VISITOR_STORAGE_KEY, cookieId);
    } catch {
      // Cookie remains the persistent backup.
    }

    fallbackVisitorId = cookieId;

    return cookieId;
  }

  // 3. Reuse the in-memory ID if one already exists.
  if (fallbackVisitorId) {
    return fallbackVisitorId;
  }

  // 4. Generate a new ID only when no saved ID exists.
  const newId = generateId();

  fallbackVisitorId = newId;

  try {
    window.localStorage.setItem(VISITOR_STORAGE_KEY, newId);
  } catch (error) {
    console.warn("[Visitor Tracking] Could not save visitor ID:", error);
  }

  setCookie(VISITOR_COOKIE_KEY, newId);

  return newId;
}

// ---------------------------------------------
// SESSION ID
// ---------------------------------------------

function getSessionId() {
  try {
    let id = window.sessionStorage.getItem(SESSION_STORAGE_KEY);

    if (!id) {
      id = generateId();
      window.sessionStorage.setItem(SESSION_STORAGE_KEY, id);
    }

    fallbackSessionId = id;

    return id;
  } catch (error) {
    console.warn("[Visitor Tracking] sessionStorage unavailable:", error);

    if (!fallbackSessionId) {
      fallbackSessionId = generateId();
    }

    return fallbackSessionId;
  }
}

// Public getters for visitor identification.
export function getCurrentVisitorId() {
  return getVisitorId();
}

export function getCurrentSessionId() {
  return getSessionId();
}

// ---------------------------------------------
// DEVICE INFORMATION
// ---------------------------------------------

function getDeviceType() {
  const userAgent = navigator.userAgent || "";

  if (/tablet|ipad/i.test(userAgent)) {
    return "tablet";
  }

  if (/mobile|android|iphone|ipod/i.test(userAgent)) {
    return "mobile";
  }

  return "desktop";
}

function getReferrer() {
  try {
    if (!document.referrer) return null;

    const url = new URL(document.referrer);

    return `${url.origin}${url.pathname}`;
  } catch {
    return null;
  }
}

// ---------------------------------------------
// EVENT TRACKING
// ---------------------------------------------

export async function trackPortfolioEvent(
  eventName,
  pagePath = window.location.pathname,
  metadata = {}
) {
  try {
    const { error } = await supabase.from("portfolio_events").insert({
      event_name: eventName,
      page_path: pagePath,
      visitor_id: getVisitorId(),
      session_id: getSessionId(),
      referrer: getReferrer(),
      device_type: getDeviceType(),
      metadata,
    });

    if (error) {
      console.error("[Visitor Tracking]", error.message);
    }

    return !error;
  } catch (error) {
    console.error("[Visitor Tracking]", error);
    return false;
  }
}

// ---------------------------------------------
// PAGE VIEW TRACKING
// ---------------------------------------------

export function trackPageView() {
  const currentPath = window.location.pathname;
  const now = Date.now();

  // Prevent duplicate events from React StrictMode.
  if (
    lastPageView.path === currentPath &&
    now - lastPageView.timestamp < 1000
  ) {
    return;
  }

  lastPageView = {
    path: currentPath,
    timestamp: now,
  };

  trackPortfolioEvent("page_view", currentPath);
}

// ---------------------------------------------
// SESSION HEARTBEAT
// ---------------------------------------------

export function startSessionHeartbeat() {
  const sendHeartbeat = () => {
    if (document.visibilityState === "visible") {
      trackPortfolioEvent("session_heartbeat");
    }
  };

  sendHeartbeat();

  const interval = window.setInterval(sendHeartbeat, HEARTBEAT_INTERVAL);

  const handleVisibilityChange = () => {
    if (document.visibilityState === "visible") {
      sendHeartbeat();
    }
  };

  document.addEventListener("visibilitychange", handleVisibilityChange);

  return () => {
    window.clearInterval(interval);

    document.removeEventListener("visibilitychange", handleVisibilityChange);
  };
}
