import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./app/App.jsx";

console.log("APP INITIALIZED");

window.addEventListener("beforeunload", () => {
  console.log("PAGE IS RELOADING");
});

document.addEventListener("visibilitychange", () => {
  console.log("TAB VISIBILITY:", document.visibilityState);
});

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
