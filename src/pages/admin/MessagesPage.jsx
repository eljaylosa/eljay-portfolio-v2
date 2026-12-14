import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Inbox,
  Mail,
  MailOpen,
  Archive,
  Trash2,
  Reply,
  ArrowLeft,
  X,
  LoaderCircle,
  RefreshCw,
  Check,
  CalendarDays,
  ExternalLink,
} from "lucide-react";
import { supabase } from "../../services/supabase";

const FILTERS = [
  { label: "All", value: "all" },
  { label: "Unread", value: "unread" },
  { label: "Read", value: "read" },
  { label: "Replied", value: "replied" },
  { label: "Archived", value: "archived" },
];

function formatDate(date) {
  if (!date) return "Unknown date";

  return new Date(date).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

function StatusBadge({ status }) {
  const styles = {
    unread: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    read: "bg-zinc-500/10 text-zinc-400 border-zinc-500/20",
    replied: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    archived: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${
        styles[status] || styles.read
      }`}
    >
      {status || "read"}
    </span>
  );
}

function StatCard({ label, value, icon: Icon, description }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#111113] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-zinc-400">{label}</p>
        <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2">
          <Icon size={18} className="text-zinc-300" />
        </div>
      </div>

      <p className="mt-4 text-3xl font-semibold text-white">{value}</p>
      <p className="mt-1 text-xs text-zinc-500">{description}</p>
    </div>
  );
}

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [mobileViewerOpen, setMobileViewerOpen] = useState(false);

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setMessages([]);
    } else {
      setMessages(data || []);
    }

    setLoading(false);
  }

  const stats = useMemo(
    () => ({
      total: messages.length,
      unread: messages.filter((item) => item.status === "unread").length,
      replied: messages.filter((item) => item.status === "replied").length,
      archived: messages.filter((item) => item.status === "archived").length,
    }),
    [messages]
  );

  const filteredMessages = useMemo(() => {
    return messages.filter((item) => {
      const query = search.toLowerCase();

      const matchesSearch =
        (item.sender_name || "").toLowerCase().includes(query) ||
        (item.sender_email || "").toLowerCase().includes(query) ||
        (item.subject || "").toLowerCase().includes(query) ||
        (item.message || "").toLowerCase().includes(query);

      const matchesFilter =
        activeFilter === "all" || item.status === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [messages, search, activeFilter]);

  function showSuccess(message) {
    setSuccess(message);
    window.setTimeout(() => setSuccess(""), 3000);
  }

  async function updateMessageStatus(id, status) {
    setError("");

    const { error: updateError } = await supabase
      .from("messages")
      .update({ status })
      .eq("id", id);

    if (updateError) {
      setError(updateError.message);
      return false;
    }

    setMessages((previous) =>
      previous.map((item) => (item.id === id ? { ...item, status } : item))
    );

    setSelectedMessage((previous) =>
      previous?.id === id ? { ...previous, status } : previous
    );

    return true;
  }

  async function openMessage(message) {
    setSelectedMessage(message);
    setMobileViewerOpen(true);

    if (message.status === "unread") {
      const updated = await updateMessageStatus(message.id, "read");

      if (!updated) {
        setSelectedMessage(message);
      }
    }
  }

  async function handleDelete(message) {
    const confirmed = window.confirm(
      `Permanently delete the message from ${message.sender_name}?`
    );

    if (!confirmed) return;

    setError("");

    const { error: deleteError } = await supabase
      .from("messages")
      .delete()
      .eq("id", message.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMessages((previous) =>
      previous.filter((item) => item.id !== message.id)
    );

    if (selectedMessage?.id === message.id) {
      setSelectedMessage(null);
      setMobileViewerOpen(false);
    }

    showSuccess("Message deleted successfully.");
  }

  function handleReply(message) {
    if (!message.sender_email) {
      setError("This message does not have a valid sender email.");
      return;
    }

    const subject = message.subject
      ? `Re: ${message.subject}`
      : "Re: Your message";

    const body = `Hi ${message.sender_name || "there"},\n\n`;

    const params = new URLSearchParams({
      view: "cm",
      fs: "1",
      to: message.sender_email,
      su: subject,
      body,
    });

    const gmailComposeUrl = `https://mail.google.com/mail/?${params.toString()}`;

    window.open(gmailComposeUrl, "_blank", "noopener,noreferrer");
  }

  async function handleArchive(message) {
    const newStatus = message.status === "archived" ? "read" : "archived";

    const updated = await updateMessageStatus(message.id, newStatus);

    if (updated) {
      showSuccess(
        newStatus === "archived"
          ? "Message archived."
          : "Message restored to inbox."
      );
    }
  }

  async function handleToggleRead(message) {
    const newStatus = message.status === "unread" ? "read" : "unread";

    await updateMessageStatus(message.id, newStatus);
  }

  return (
    <div className="space-y-7 text-white">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Workspace / Communication
          </p>
          <h1 className="text-2xl font-semibold tracking-tight">Messages</h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage inquiries and messages from your portfolio visitors.
          </p>
        </div>

        <button
          onClick={fetchMessages}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm text-zinc-300 transition hover:bg-white/5 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh Inbox
        </button>
      </div>

      {/* Statistics */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Messages"
          value={stats.total}
          icon={Inbox}
          description="All received messages"
        />
        <StatCard
          label="Unread"
          value={stats.unread}
          icon={Mail}
          description="Messages waiting for review"
        />
        <StatCard
          label="Replied"
          value={stats.replied}
          icon={Check}
          description="Marked as replied"
        />
        <StatCard
          label="Archived"
          value={stats.archived}
          icon={Archive}
          description="Stored archived messages"
        />
      </div>

      {/* Notifications */}
      {error && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          <span>{error}</span>
          <button onClick={() => setError("")}>
            <X size={16} />
          </button>
        </div>
      )}

      {success && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">
          <Check size={16} />
          {success}
        </div>
      )}

      {/* Inbox */}
      <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#111113]">
        <div className="border-b border-white/10 p-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative flex-1">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name, email, subject, or message..."
                className="w-full rounded-xl border border-white/10 bg-[#09090b] py-2.5 pl-10 pr-4 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-white/30"
              />
            </div>

            <div className="flex flex-wrap gap-1 rounded-xl border border-white/10 bg-[#09090b] p-1">
              {FILTERS.map((filter) => (
                <button
                  key={filter.value}
                  onClick={() => setActiveFilter(filter.value)}
                  className={`rounded-lg px-3 py-2 text-xs font-medium transition ${
                    activeFilter === filter.value
                      ? "bg-white text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid min-h-[560px] lg:grid-cols-[340px_minmax(0,1fr)]">
          {/* Message list */}
          <div
            className={`border-r border-white/10 ${
              mobileViewerOpen ? "hidden lg:block" : "block"
            }`}
          >
            <div className="flex items-center justify-between border-b border-white/5 px-4 py-3">
              <p className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                Inbox
              </p>
              <span className="text-xs text-zinc-500">
                {filteredMessages.length} messages
              </span>
            </div>

            {loading ? (
              <div className="flex items-center justify-center gap-2 py-16 text-sm text-zinc-500">
                <LoaderCircle size={17} className="animate-spin" />
                Loading inbox...
              </div>
            ) : filteredMessages.length === 0 ? (
              <div className="px-5 py-16 text-center">
                <Inbox size={27} className="mx-auto mb-3 text-zinc-600" />
                <p className="text-sm font-medium text-zinc-300">
                  No messages found
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Try another filter or search term.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-white/5">
                {filteredMessages.map((message) => {
                  const isSelected = selectedMessage?.id === message.id;

                  return (
                    <button
                      key={message.id}
                      onClick={() => openMessage(message)}
                      className={`w-full p-4 text-left transition hover:bg-white/[0.04] ${
                        isSelected ? "bg-white/[0.05]" : ""
                      } ${
                        message.status === "unread"
                          ? "border-l-2 border-l-blue-400"
                          : "border-l-2 border-l-transparent"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-xs font-semibold text-zinc-300">
                            {(message.sender_name || "?")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <p
                            className={`truncate text-sm ${
                              message.status === "unread"
                                ? "font-semibold text-white"
                                : "font-medium text-zinc-300"
                            }`}
                          >
                            {message.sender_name || "Unknown sender"}
                          </p>
                        </div>

                        <span className="shrink-0 text-[10px] text-zinc-600">
                          {formatDate(message.created_at)}
                        </span>
                      </div>

                      <p className="mt-3 truncate text-sm text-zinc-300">
                        {message.subject || "(No subject)"}
                      </p>

                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-500">
                        {message.message}
                      </p>

                      <div className="mt-3">
                        <StatusBadge status={message.status} />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Message viewer */}
          <div
            className={`min-w-0 ${
              mobileViewerOpen ? "block" : "hidden lg:block"
            }`}
          >
            {selectedMessage ? (
              <div className="flex h-full flex-col">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-4">
                  <button
                    onClick={() => setMobileViewerOpen(false)}
                    className="inline-flex items-center gap-2 text-sm text-zinc-400 hover:text-white lg:hidden"
                  >
                    <ArrowLeft size={16} />
                    Back to inbox
                  </button>

                  <div className="flex items-center gap-2">
                    <StatusBadge status={selectedMessage.status} />
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleToggleRead(selectedMessage)}
                      title={
                        selectedMessage.status === "unread"
                          ? "Mark as read"
                          : "Mark as unread"
                      }
                      className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                    >
                      {selectedMessage.status === "unread" ? (
                        <MailOpen size={16} />
                      ) : (
                        <Mail size={16} />
                      )}
                    </button>

                    <button
                      onClick={() => handleArchive(selectedMessage)}
                      title={
                        selectedMessage.status === "archived"
                          ? "Restore message"
                          : "Archive message"
                      }
                      className="rounded-lg border border-white/10 p-2 text-zinc-400 hover:bg-white/5 hover:text-white"
                    >
                      <Archive size={16} />
                    </button>

                    <button
                      onClick={() => handleDelete(selectedMessage)}
                      title="Delete message"
                      className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-5 sm:p-7">
                  <h2 className="text-xl font-semibold leading-snug text-white">
                    {selectedMessage.subject || "(No subject)"}
                  </h2>

                  <div className="mt-6 flex flex-col gap-4 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-sm font-semibold text-zinc-300">
                        {(selectedMessage.sender_name || "?")
                          .charAt(0)
                          .toUpperCase()}
                      </div>

                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">
                          {selectedMessage.sender_name || "Unknown sender"}
                        </p>
                        <a
                          href={`mailto:${selectedMessage.sender_email}`}
                          className="mt-0.5 block truncate text-xs text-zinc-400 hover:text-white"
                        >
                          {selectedMessage.sender_email}
                        </a>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-zinc-500">
                      <CalendarDays size={14} />
                      {formatDate(selectedMessage.created_at)}
                    </div>
                  </div>

                  <div className="whitespace-pre-wrap break-words py-7 text-sm leading-8 text-zinc-300">
                    {selectedMessage.message}
                  </div>
                </div>

                <div className="border-t border-white/10 p-5 sm:px-7">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="text-xs text-zinc-500">
                      Reply directly to{" "}
                      {selectedMessage.sender_name || "sender"}.
                    </p>

                    <button
                      onClick={() => handleReply(selectedMessage)}
                      className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-black transition hover:bg-zinc-200"
                    >
                      <Reply size={16} />
                      Reply via Gmail
                      <ExternalLink size={14} />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex h-full min-h-[450px] flex-col items-center justify-center px-5 text-center">
                <div className="mb-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
                  <MailOpen size={30} className="text-zinc-500" />
                </div>
                <h3 className="font-medium text-zinc-200">Select a message</h3>
                <p className="mt-1 max-w-xs text-sm text-zinc-500">
                  Choose a message from your inbox to read its contents.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
