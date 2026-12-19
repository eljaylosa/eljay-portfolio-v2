import { supabase } from "./supabase";

const HEARTBEAT_INTERVAL = 30_000;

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

function getOrCreateId(storage, key, fallback) {
  try {
    let id = storage.getItem(key);

    if (!id) {
      id = generateId();
      storage.setItem(key, id);
    }

    return id;
  } catch {
    if (!fallback.value) {
      fallback.value = generateId();
    }

    return fallback.value;
  }
}

function getVisitorId() {
  return getOrCreateId(window.localStorage, "eljay-visitor-id", {
    get value() {
      return fallbackVisitorId;
    },
    set value(value) {
      fallbackVisitorId = value;
    },
  });
}

function getSessionId() {
  return getOrCreateId(window.sessionStorage, "eljay-session-id", {
    get value() {
      return fallbackSessionId;
    },
    set value(value) {
      fallbackSessionId = value;
    },
  });
}

// Public getters for the optional visitor identification feature.
export function getCurrentVisitorId() {
  return getVisitorId();
}

export function getCurrentSessionId() {
  return getSessionId();
}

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
