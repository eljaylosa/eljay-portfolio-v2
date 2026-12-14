import { useState } from "react";
import { supabase } from "../../../services/supabase";
import ScreenFrame from "../../../components/experience/ScreenFrame";

export default function ContactScreen({ profile = {}, socialLinks = [] }) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const [sending, setSending] = useState(false);
  const [formMessage, setFormMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  function updateField(field, value) {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (sending) return;

    const payload = {
      sender_name: formData.name.trim(),
      sender_email: formData.email.trim(),
      subject: formData.subject.trim(),
      message: formData.message.trim(),
    };

    if (!payload.sender_name || !payload.sender_email || !payload.message) {
      setMessageType("error");
      setFormMessage("Please complete all required fields.");
      return;
    }

    setSending(true);
    setFormMessage("");
    setMessageType("");

    try {
      const { error } = await supabase.from("messages").insert([payload]);

      if (error) {
        console.error("[Contact Form]", error);

        setMessageType("error");
        setFormMessage("Unable to send your message. Please try again.");

        return;
      }

      setMessageType("success");
      setFormMessage(
        "Your message has been transmitted successfully. Thank you!"
      );

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("[Contact Form]", error);

      setMessageType("error");
      setFormMessage("Something went wrong. Please try again.");
    } finally {
      setSending(false);
    }
  }

  const inputClass =
    "mt-2 w-full border border-blue-300/15 bg-[#071020]/80 px-4 py-3 text-sm text-white outline-none transition-all duration-300 placeholder:text-slate-600 hover:border-blue-300/30 focus:border-cyan-300/60 focus:bg-blue-400/[0.04] focus:shadow-[0_0_18px_rgba(34,211,238,0.07)]";

  const labelClass =
    "block text-[10px] font-medium tracking-[0.2em] text-blue-100/70";

  return (
    <ScreenFrame
      number="07"
      eyebrow="LET'S CONNECT"
      title="CONTACT"
      description="Have an idea or opportunity? Let's talk."
      backgroundVideo="/videos/sections/contact.mp4"
    >
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-[0.85fr_1.15fr] xl:gap-12">
        {/* Contact information */}
        <section className="flex flex-col gap-7">
          <div>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-7 bg-cyan-300/70" />
              <span className="text-[10px] tracking-[0.25em] text-blue-200/50">
                ESTABLISH CONNECTION
              </span>
            </div>

            <h2 className="max-w-md text-2xl font-semibold leading-snug tracking-wide text-white sm:text-3xl">
              Let's create something
              <span className="text-cyan-200"> meaningful.</span>
            </h2>

            <p className="mt-5 max-w-md text-sm leading-7 text-slate-400">
              I'm always interested in meeting people, exploring ideas, and
              discovering opportunities to create something meaningful. Whether
              it's a project, collaboration, or just a conversation, feel free
              to reach out.
            </p>
          </div>

          {/* Contact details */}
          <div className="space-y-3">
            {profile.email && (
              <a
                href={`mailto:${profile.email}`}
                className="group flex items-center gap-4 border border-blue-300/10 bg-[#0A1427]/70 p-4 transition-all duration-300 hover:border-cyan-300/35 hover:bg-blue-400/[0.04]"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-blue-300/20 bg-blue-300/5 text-lg text-cyan-200 transition-colors group-hover:border-cyan-300/50">
                  @
                </div>

                <div className="min-w-0 flex-1">
                  <span className="block text-[9px] tracking-[0.2em] text-slate-500">
                    EMAIL ADDRESS
                  </span>

                  <span className="mt-1 block break-all text-sm text-slate-200 transition-colors group-hover:text-cyan-200">
                    {profile.email}
                  </span>
                </div>

                <span className="text-cyan-300/50 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1">
                  ↗
                </span>
              </a>
            )}

            {profile.location && (
              <div className="flex items-center gap-4 border border-blue-300/10 bg-[#0A1427]/70 p-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center border border-blue-300/20 bg-blue-300/5 text-lg text-cyan-200">
                  ⌖
                </div>

                <div>
                  <span className="block text-[9px] tracking-[0.2em] text-slate-500">
                    CURRENT LOCATION
                  </span>

                  <span className="mt-1 block text-sm text-slate-200">
                    {profile.location}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Social links */}
          {socialLinks.length > 0 && (
            <div>
              <div className="mb-4 flex items-center gap-3">
                <span className="h-px w-7 bg-cyan-300/70" />
                <span className="text-[10px] tracking-[0.25em] text-blue-200/50">
                  FIND ME ELSEWHERE
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {socialLinks.map((link) => {
                  const url = link.url || link.link_url || link.profile_url;

                  if (!url) return null;

                  return (
                    <a
                      key={link.id}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-blue-300/15 bg-[#0A1427]/70 px-4 py-3 text-xs tracking-wide text-slate-300 transition-all duration-300 hover:border-cyan-300/40 hover:bg-blue-400/[0.06] hover:text-cyan-200"
                    >
                      {link.platform || link.name || link.title || "Social"}
                      <span className="ml-2 text-cyan-300/60">↗</span>
                    </a>
                  );
                })}
              </div>
            </div>
          )}

          {/* Terminal status */}
          <div className="mt-auto border border-cyan-300/10 bg-cyan-300/[0.03] p-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 animate-pulse rounded-full bg-cyan-300" />
              <span className="text-[10px] tracking-[0.2em] text-cyan-200/80">
                COMMUNICATION CHANNEL READY
              </span>
            </div>

            <p className="mt-2 text-xs leading-5 text-slate-500">
              Your message will be delivered through the ELJAY STUDIO contact
              system.
            </p>
          </div>
        </section>

        {/* Contact form */}
        <section className="relative border border-blue-300/15 bg-[#0A1427]/80 p-5 sm:p-7">
          <div className="mb-7 flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="h-px w-7 bg-cyan-300/70" />
                <span className="text-[10px] tracking-[0.25em] text-blue-200/50">
                  OUTGOING TRANSMISSION
                </span>
              </div>

              <h2 className="text-lg font-semibold tracking-wide text-white sm:text-xl">
                SEND A MESSAGE
              </h2>
            </div>

            <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-blue-300/20 bg-blue-300/5 text-lg text-cyan-200">
              ↗
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label htmlFor="contact-name" className={labelClass}>
                YOUR NAME <span className="text-cyan-300">*</span>
              </label>

              <input
                id="contact-name"
                type="text"
                required
                maxLength={100}
                autoComplete="name"
                placeholder="Enter your name"
                value={formData.name}
                onChange={(event) => updateField("name", event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contact-email" className={labelClass}>
                EMAIL ADDRESS <span className="text-cyan-300">*</span>
              </label>

              <input
                id="contact-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                placeholder="your@email.com"
                value={formData.email}
                onChange={(event) => updateField("email", event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contact-subject" className={labelClass}>
                SUBJECT
              </label>

              <input
                id="contact-subject"
                type="text"
                maxLength={150}
                placeholder="What's this about?"
                value={formData.subject}
                onChange={(event) => updateField("subject", event.target.value)}
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="contact-message" className={labelClass}>
                MESSAGE <span className="text-cyan-300">*</span>
              </label>

              <textarea
                id="contact-message"
                required
                rows={5}
                maxLength={5000}
                placeholder="Write your message here..."
                value={formData.message}
                onChange={(event) => updateField("message", event.target.value)}
                className={`${inputClass} min-h-[140px] resize-y`}
              />
            </div>

            {/* Feedback */}
            {formMessage && (
              <div
                role="status"
                aria-live="polite"
                className={`border px-4 py-3 text-xs leading-6 ${
                  messageType === "success"
                    ? "border-cyan-300/25 bg-cyan-300/5 text-cyan-200"
                    : "border-rose-400/25 bg-rose-400/5 text-rose-300"
                }`}
              >
                <span className="mr-2">
                  {messageType === "success" ? "✓" : "!"}
                </span>
                {formMessage}
              </div>
            )}

            <button
              type="submit"
              disabled={sending}
              className="group flex w-full items-center justify-center gap-3 border border-cyan-300/40 bg-cyan-300/10 px-6 py-4 text-xs font-semibold tracking-[0.2em] text-cyan-100 transition-all duration-300 hover:border-cyan-200 hover:bg-cyan-300/20 hover:shadow-[0_0_25px_rgba(34,211,238,0.12)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {sending ? (
                <>
                  <span className="h-3 w-3 animate-spin rounded-full border border-cyan-200/30 border-t-cyan-200" />
                  TRANSMITTING...
                </>
              ) : (
                <>
                  SEND MESSAGE
                  <span className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1">
                    ↗
                  </span>
                </>
              )}
            </button>

            <p className="text-center text-[9px] tracking-[0.15em] text-slate-600">
              REQUIRED FIELDS ARE MARKED WITH *
            </p>
          </form>

          <div className="pointer-events-none absolute right-0 top-0 h-8 w-8 border-r border-t border-cyan-300/30" />
          <div className="pointer-events-none absolute bottom-0 left-0 h-px w-0 bg-cyan-300/70 transition-all duration-700 hover:w-full" />
        </section>
      </div>
    </ScreenFrame>
  );
}
