import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { trackPageView, trackEvent } from "../services/analytics";

const ALLOWED_CLICK_EVENTS = [
  "contact_click",
  "resume_download",
  "social_click",
  "outbound_click",
];

export default function PortfolioAnalytics() {
  const location = useLocation();
  const previousPath = useRef(null);

  useEffect(() => {
    const currentPath = location.pathname;

    // Avoid duplicate page views during React StrictMode effect checks.
    if (previousPath.current === currentPath) return;

    previousPath.current = currentPath;

    // Never track admin routes.
    if (currentPath.startsWith("/admin")) return;

    trackPageView(currentPath);
  }, [location.pathname]);

  useEffect(() => {
    function handleTrackedClick(event) {
      const target = event.target.closest("[data-analytics-event]");

      if (!target) return;

      const eventName = target.dataset.analyticsEvent;

      if (!ALLOWED_CLICK_EVENTS.includes(eventName)) return;

      trackEvent(eventName, {
        metadata: {
          label:
            target.dataset.analyticsLabel ||
            target.textContent.trim().slice(0, 100),
          target: target.dataset.analyticsTarget || null,
        },
      });
    }

    document.addEventListener("click", handleTrackedClick);

    return () => {
      document.removeEventListener("click", handleTrackedClick);
    };
  }, []);

  return null;
}
