import {
  Sun,
  Mountain,
  Waves,
  Grid3X3,
  Leaf,
  CircleDot,
  Sparkles,
  Crosshair,
} from "lucide-react";

export default function ThemeAtmosphere() {
  return (
    <div className="theme-atmosphere" aria-hidden="true">
      <div className="theme-atmosphere__grain" />
      <div className="theme-atmosphere__glow" />

      {/* OBSIDIAN */}
      <div className="theme-art theme-art--obsidian">
        <div className="obsidian-orbit obsidian-orbit--one" />
        <div className="obsidian-orbit obsidian-orbit--two" />
        <Sparkles className="obsidian-sparkle" />
        <CircleDot className="obsidian-dot" />
      </div>

      {/* JAPANESE RETRO */}
      <div className="theme-art theme-art--japanese">
        <Sun className="japan-sun" />
        <Mountain className="japan-mountain" />
        <Waves className="japan-waves" />
        <span className="japan-decoration">日本</span>
        <span className="japan-stamp">EST. 2006</span>
      </div>

      {/* NEO TOKYO */}
      <div className="theme-art theme-art--neo">
        <div className="neo-grid" />
        <Crosshair className="neo-crosshair" />
        <span className="neo-label">SYSTEM ONLINE</span>
        <span className="neo-code">ELJ-026</span>
      </div>

      {/* SWISS EDITORIAL */}
      <div className="theme-art theme-art--swiss">
        <Grid3X3 className="swiss-grid-icon" />
        <span className="swiss-number">01—08</span>
        <div className="swiss-red-shape" />
        <span className="swiss-caption">FORM FOLLOWS FUNCTION</span>
      </div>

      {/* EVERGREEN */}
      <div className="theme-art theme-art--evergreen">
        <Leaf className="evergreen-leaf evergreen-leaf--one" />
        <Leaf className="evergreen-leaf evergreen-leaf--two" />
        <div className="evergreen-ring evergreen-ring--one" />
        <div className="evergreen-ring evergreen-ring--two" />
        <span className="evergreen-caption">GROW WITH PURPOSE</span>
      </div>
    </div>
  );
}
