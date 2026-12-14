import { useEffect, useState } from "react";
import {
  Settings,
  Globe,
  Palette,
  ShieldCheck,
  UserCog,
  Save,
  LoaderCircle,
  Check,
  RefreshCw,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  ExternalLink,
} from "lucide-react";
import { supabase } from "../../services/supabase";
import { useAuth } from "../../contexts/AuthContext";

const DEFAULT_SETTINGS = {
  general: {
    site_title: "ELJAY STUDIO",
    tagline: "Creative Developer Portfolio",
    description: "",
    contact_email: "",
    location: "",
  },
  appearance: {
    theme: "dark",
    accent_color: "#ffffff",
    show_animations: true,
    show_preloader: true,
  },
  privacy: {
    portfolio_public: true,
    contact_form_enabled: true,
    show_resume: true,
  },
};

const TABS = [
  { id: "general", label: "General", icon: Globe },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "privacy", label: "Privacy", icon: ShieldCheck },
  { id: "account", label: "Account", icon: UserCog },
];

function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  description,
}) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-300">
        {label}
      </label>

      <input
        type={type}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
      />

      {description && (
        <p className="mt-2 text-xs text-zinc-500">{description}</p>
      )}
    </div>
  );
}

function TextAreaField({ label, value, onChange, placeholder, rows = 4 }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-medium text-zinc-300">
        {label}
      </label>

      <textarea
        rows={rows}
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full resize-y rounded-xl border border-white/10 bg-[#09090b] px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
      />
    </div>
  );
}

function Toggle({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-medium text-zinc-200">{label}</p>
        <p className="mt-1 text-xs text-zinc-500">{description}</p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? "bg-emerald-500" : "bg-zinc-700"
        }`}
      >
        <span
          className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
            checked ? "left-6" : "left-1"
          }`}
        />
      </button>
    </div>
  );
}

function SectionHeader({ title, description }) {
  return (
    <div className="mb-6">
      <h2 className="text-lg font-semibold text-white">{title}</h2>
      <p className="mt-1 text-sm text-zinc-500">{description}</p>
    </div>
  );
}

export default function SettingsPage() {
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState("general");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [updatingPassword, setUpdatingPassword] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  async function fetchSettings() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("site_settings")
      .select("setting_key, setting_value")
      .in("setting_key", [
        "portfolio_general",
        "portfolio_appearance",
        "portfolio_privacy",
      ]);

    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }

    const nextSettings = {
      general: { ...DEFAULT_SETTINGS.general },
      appearance: { ...DEFAULT_SETTINGS.appearance },
      privacy: { ...DEFAULT_SETTINGS.privacy },
    };

    (data || []).forEach((item) => {
      if (item.setting_key === "portfolio_general") {
        nextSettings.general = {
          ...nextSettings.general,
          ...(item.setting_value || {}),
        };
      }

      if (item.setting_key === "portfolio_appearance") {
        nextSettings.appearance = {
          ...nextSettings.appearance,
          ...(item.setting_value || {}),
        };
      }

      if (item.setting_key === "portfolio_privacy") {
        nextSettings.privacy = {
          ...nextSettings.privacy,
          ...(item.setting_value || {}),
        };
      }
    });

    setSettings(nextSettings);
    setLoading(false);
  }

  function updateField(section, field, value) {
    setSettings((previous) => ({
      ...previous,
      [section]: {
        ...previous[section],
        [field]: value,
      },
    }));
  }

  function showSuccess(message) {
    setSuccess(message);
    window.setTimeout(() => setSuccess(""), 3000);
  }

  async function saveSection(section) {
    setSaving(true);
    setError("");
    setSuccess("");

    const settingKeys = {
      general: "portfolio_general",
      appearance: "portfolio_appearance",
      privacy: "portfolio_privacy",
    };

    const { error: saveError } = await supabase.from("site_settings").upsert(
      {
        setting_key: settingKeys[section],
        setting_value: settings[section],
        is_public: true,
      },
      { onConflict: "setting_key" }
    );

    if (saveError) {
      setError(saveError.message);
      setSaving(false);
      return;
    }

    showSuccess("Settings saved successfully.");
    setSaving(false);
  }

  async function updatePassword(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (!newPassword || newPassword.length < 6) {
      setError("Your new password must contain at least 6 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setUpdatingPassword(true);

    const { error: passwordError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (passwordError) {
      setError(passwordError.message);
    } else {
      setNewPassword("");
      setConfirmPassword("");
      showSuccess("Your password has been updated.");
    }

    setUpdatingPassword(false);
  }

  function renderSaveButton(section) {
    return (
      <div className="flex justify-end border-t border-white/10 pt-5">
        <button
          onClick={() => saveSection(section)}
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
        >
          {saving ? (
            <LoaderCircle size={16} className="animate-spin" />
          ) : (
            <Save size={16} />
          )}
          Save Changes
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-sm text-zinc-400">
        <LoaderCircle size={20} className="animate-spin" />
        Loading settings...
      </div>
    );
  }

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Workspace / System
          </p>

          <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>

          <p className="mt-1 text-sm text-zinc-400">
            Manage your portfolio configuration and administrator account.
          </p>
        </div>

        <button
          onClick={fetchSettings}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5"
        >
          <RefreshCw size={16} />
          Reload Settings
        </button>
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <EyeOff size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <Check size={16} />
          {success}
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[230px_minmax(0,1fr)]">
        {/* Settings Navigation */}
        <aside className="h-fit rounded-2xl border border-white/10 bg-[#111113] p-3">
          <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
            Configuration
          </p>

          <nav className="space-y-1">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm transition ${
                    active
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon size={17} />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="mt-5 border-t border-white/10 px-3 pt-4">
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-zinc-600">
              Administrator
            </p>
            <p className="mt-2 truncate text-xs text-zinc-400">
              {user?.email || "Admin account"}
            </p>
          </div>
        </aside>

        {/* Settings Content */}
        <main className="min-w-0 rounded-2xl border border-white/10 bg-[#111113] p-5 sm:p-7">
          {activeTab === "general" && (
            <div>
              <SectionHeader
                title="General Settings"
                description="Manage the basic information and identity of your portfolio."
              />

              <div className="space-y-5">
                <TextField
                  label="Portfolio Name"
                  value={settings.general.site_title}
                  onChange={(value) =>
                    updateField("general", "site_title", value)
                  }
                  placeholder="ELJAY STUDIO"
                />

                <TextField
                  label="Tagline"
                  value={settings.general.tagline}
                  onChange={(value) => updateField("general", "tagline", value)}
                  placeholder="Creative Developer Portfolio"
                />

                <TextAreaField
                  label="Portfolio Description"
                  value={settings.general.description}
                  onChange={(value) =>
                    updateField("general", "description", value)
                  }
                  placeholder="A short introduction to your portfolio..."
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <TextField
                    label="Contact Email"
                    type="email"
                    value={settings.general.contact_email}
                    onChange={(value) =>
                      updateField("general", "contact_email", value)
                    }
                    placeholder="hello@example.com"
                  />

                  <TextField
                    label="Location"
                    value={settings.general.location}
                    onChange={(value) =>
                      updateField("general", "location", value)
                    }
                    placeholder="Bataan, Philippines"
                  />
                </div>
              </div>

              <div className="mt-8">{renderSaveButton("general")}</div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div>
              <SectionHeader
                title="Appearance"
                description="Configure the visual preferences for your future public portfolio."
              />

              <div className="space-y-6">
                <div>
                  <label className="mb-3 block text-sm font-medium text-zinc-300">
                    Portfolio Theme
                  </label>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {[
                      {
                        value: "dark",
                        label: "Dark",
                        background: "bg-[#09090b]",
                        text: "text-white",
                      },
                      {
                        value: "light",
                        label: "Light",
                        background: "bg-zinc-200",
                        text: "text-zinc-900",
                      },
                    ].map((theme) => (
                      <button
                        key={theme.value}
                        onClick={() =>
                          updateField("appearance", "theme", theme.value)
                        }
                        className={`rounded-xl border p-3 text-left transition ${
                          settings.appearance.theme === theme.value
                            ? "border-white/50"
                            : "border-white/10 hover:border-white/30"
                        }`}
                      >
                        <div
                          className={`mb-3 flex h-20 items-center justify-center rounded-lg ${theme.background} ${theme.text}`}
                        >
                          <span className="text-sm font-semibold">
                            ELJAY STUDIO
                          </span>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-zinc-300">
                            {theme.label}
                          </span>

                          {settings.appearance.theme === theme.value && (
                            <Check size={16} className="text-emerald-400" />
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-3 block text-sm font-medium text-zinc-300">
                    Accent Color
                  </label>

                  <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-[#09090b] p-3">
                    <input
                      type="color"
                      value={settings.appearance.accent_color}
                      onChange={(event) =>
                        updateField(
                          "appearance",
                          "accent_color",
                          event.target.value
                        )
                      }
                      className="h-10 w-12 cursor-pointer rounded-lg border-0 bg-transparent"
                    />

                    <span className="font-mono text-sm text-zinc-300">
                      {settings.appearance.accent_color}
                    </span>
                  </div>
                </div>

                <div className="divide-y divide-white/10 border-y border-white/10">
                  <Toggle
                    label="Enable Animations"
                    description="Allow animations and transitions on the public website."
                    checked={settings.appearance.show_animations}
                    onChange={(value) =>
                      updateField("appearance", "show_animations", value)
                    }
                  />

                  <Toggle
                    label="Show Preloader"
                    description="Display a loading screen when visitors open the portfolio."
                    checked={settings.appearance.show_preloader}
                    onChange={(value) =>
                      updateField("appearance", "show_preloader", value)
                    }
                  />
                </div>
              </div>

              <div className="mt-8">{renderSaveButton("appearance")}</div>
            </div>
          )}

          {activeTab === "privacy" && (
            <div>
              <SectionHeader
                title="Privacy & Visibility"
                description="Configure the intended visibility and contact options for your public portfolio."
              />

              <div className="divide-y divide-white/10 border-y border-white/10">
                <Toggle
                  label="Public Portfolio"
                  description="Allow your portfolio to be presented as publicly available."
                  checked={settings.privacy.portfolio_public}
                  onChange={(value) =>
                    updateField("privacy", "portfolio_public", value)
                  }
                />

                <Toggle
                  label="Contact Form"
                  description="Allow visitors to submit messages through your portfolio."
                  checked={settings.privacy.contact_form_enabled}
                  onChange={(value) =>
                    updateField("privacy", "contact_form_enabled", value)
                  }
                />

                <Toggle
                  label="Show Resume"
                  description="Allow your resume to be displayed or downloaded publicly."
                  checked={settings.privacy.show_resume}
                  onChange={(value) =>
                    updateField("privacy", "show_resume", value)
                  }
                />
              </div>

              <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck
                    size={19}
                    className="mt-0.5 shrink-0 text-amber-400"
                  />
                  <div>
                    <p className="text-sm font-medium text-amber-300">
                      Public website integration pending
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                      These settings are saved in Supabase, but they will not
                      change the actual public website until we connect them
                      during the portfolio integration phase.
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-8">{renderSaveButton("privacy")}</div>
            </div>
          )}

          {activeTab === "account" && (
            <div>
              <SectionHeader
                title="Administrator Account"
                description="View your administrator account and update its password."
              />

              <div className="mb-8 rounded-xl border border-white/10 bg-[#09090b] p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.05]">
                    <UserCog size={20} className="text-zinc-300" />
                  </div>

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white">
                      Administrator
                    </p>
                    <p className="truncate text-xs text-zinc-500">
                      {user?.email || "No email available"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 border-t border-white/10 pt-4">
                  <p className="text-xs text-zinc-500">User ID</p>
                  <p className="mt-1 break-all font-mono text-xs text-zinc-400">
                    {user?.id || "Unavailable"}
                  </p>
                </div>
              </div>

              <form onSubmit={updatePassword} className="space-y-5">
                <div className="mb-5">
                  <h3 className="font-medium text-white">Change Password</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    Set a new password for your administrator account.
                  </p>
                </div>

                <TextField
                  label="New Password"
                  type="password"
                  value={newPassword}
                  onChange={setNewPassword}
                  placeholder="Enter new password"
                  description="Use at least 6 characters."
                />

                <TextField
                  label="Confirm New Password"
                  type="password"
                  value={confirmPassword}
                  onChange={setConfirmPassword}
                  placeholder="Confirm new password"
                />

                <div className="flex justify-end border-t border-white/10 pt-5">
                  <button
                    type="submit"
                    disabled={updatingPassword}
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:opacity-50"
                  >
                    {updatingPassword ? (
                      <LoaderCircle size={16} className="animate-spin" />
                    ) : (
                      <Lock size={16} />
                    )}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-5 text-xs text-zinc-500">
        <span>ELJAY STUDIO · Settings</span>
        <span>Configuration Workspace</span>
      </div>
    </div>
  );
}
