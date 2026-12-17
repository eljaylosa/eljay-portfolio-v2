import { useEffect, useMemo, useState } from "react";
import { supabase } from "../services/supabase";
import { setPlaylistTracks } from "../services/experienceAudio";

const MUSIC_BUCKET = "portfolio-music";

const DEFAULT_PROFILE = {
  full_name: "Eljay Losa",
  headline: "2nd Year IT Student • Aspiring Web Developer",
  bio: "I build digital experiences through code, creativity, and continuous learning. Currently exploring web development and UI/UX design.",
  profile_image: null,
  resume_url: null,
  email: "",
  location: "Bataan, Philippines",
  availability: "available",
};

function isPublic(item) {
  if (!item) return false;
  if (item.status && item.status !== "published") return false;
  if (item.is_visible === false) return false;
  if (item.is_published === false) return false;
  if (item.published === false) return false;
  return true;
}

function sortItems(items = []) {
  return [...items].sort(
    (a, b) => (a.display_order ?? 999) - (b.display_order ?? 999)
  );
}

function getStorageUrl(path) {
  if (!path) return null;

  // Already a complete URL.
  if (/^https?:\/\//i.test(path)) return path;

  const { data } = supabase.storage.from(MUSIC_BUCKET).getPublicUrl(path);

  return data?.publicUrl || null;
}

function formatMusicTrack(track) {
  return {
    ...track,
    audio_path: getStorageUrl(track.audio_path),
    cover_url: getStorageUrl(track.cover_path),
  };
}

export function getValue(object, keys, fallback = "") {
  for (const key of keys) {
    const value = object?.[key];

    if (value !== null && value !== undefined && value !== "") {
      return value;
    }
  }

  return fallback;
}

export function formatDate(date) {
  if (!date) return "Present";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return date;

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });
}

export default function usePortfolioData() {
  const [data, setData] = useState({
    profile: DEFAULT_PROFILE,
    characters: [],
    socialLinks: [],
    projects: [],
    projectImages: [],
    skills: [],
    skillCategories: [],
    experiences: [],
    education: [],
    certificates: [],
    musicTracks: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;

    async function loadPortfolio() {
      setLoading(true);
      setError(null);

      try {
        const results = await Promise.all([
          supabase
            .from("profiles")
            .select("*")
            .eq("status", "published")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),

          supabase
            .from("profile_characters")
            .select("*")
            .eq("is_visible", true)
            .order("display_order", { ascending: true }),

          supabase.from("social_links").select("*"),
          supabase.from("projects").select("*"),
          supabase.from("project_images").select("*"),
          supabase.from("skill_categories").select("*"),
          supabase.from("skills").select("*"),
          supabase.from("experiences").select("*"),
          supabase.from("education").select("*"),
          supabase.from("certificates").select("*"),

          // PUBLIC MUSIC LIBRARY
          supabase
            .from("music_tracks")
            .select("*")
            .eq("is_active", true)
            .order("display_order", { ascending: true }),
        ]);

        const [
          profileResult,
          characterResult,
          socialResult,
          projectResult,
          imageResult,
          categoryResult,
          skillResult,
          experienceResult,
          educationResult,
          certificateResult,
          musicResult,
        ] = results;

        const errors = results.slice(0, 10).filter((result) => result.error);

        errors.forEach((result) => {
          console.error("[Portfolio data]", result.error);
        });

        if (musicResult.error) {
          console.error("[Music Library] Loading failed:", musicResult.error);
        }

        if (!mounted) return;

        const musicTracks = musicResult.error
          ? []
          : sortItems(musicResult.data || []).map(formatMusicTrack);

        // Update the centralized music playback service.
        setPlaylistTracks(musicTracks);

        setData({
          profile: profileResult.data
            ? { ...DEFAULT_PROFILE, ...profileResult.data }
            : DEFAULT_PROFILE,

          characters: sortItems(characterResult.data || []).filter(
            (character) => character.is_visible === true
          ),

          socialLinks: sortItems((socialResult.data || []).filter(isPublic)),

          projects: sortItems((projectResult.data || []).filter(isPublic)),

          projectImages: imageResult.data || [],

          skillCategories: sortItems(
            (categoryResult.data || []).filter(isPublic)
          ),

          skills: sortItems((skillResult.data || []).filter(isPublic)),

          experiences: sortItems(
            (experienceResult.data || []).filter(isPublic)
          ),

          education: sortItems((educationResult.data || []).filter(isPublic)),

          certificates: sortItems(
            (certificateResult.data || []).filter(isPublic)
          ),

          musicTracks,
        });

        if (errors.length) {
          setError("Some portfolio content could not be loaded.");
        }
      } catch (err) {
        console.error("[Portfolio] Loading failed:", err);

        if (mounted) {
          setError("Unable to load portfolio content.");
        }

        setPlaylistTracks([]);
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadPortfolio();

    return () => {
      mounted = false;
    };
  }, []);

  const groupedSkills = useMemo(() => {
    if (!data.skillCategories.length) {
      return [
        {
          id: "general",
          name: "Skills",
          items: data.skills,
        },
      ];
    }

    return data.skillCategories.map((category) => ({
      ...category,
      name: getValue(category, ["name", "title"], "Other"),
      items: data.skills.filter(
        (skill) =>
          skill.category_id === category.id ||
          skill.skill_category_id === category.id
      ),
    }));
  }, [data.skillCategories, data.skills]);

  const getProjectImage = (project) => {
    const related = data.projectImages.filter(
      (image) => image.project_id === project.id
    );

    return getValue(
      project,
      ["thumbnail_url", "cover_image", "image_url", "featured_image"],
      getValue(related[0], ["image_url", "url", "image_path"], "")
    );
  };

  return {
    ...data,
    groupedSkills,
    getProjectImage,
    loading,
    error,
  };
}
