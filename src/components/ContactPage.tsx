/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import {
  Send,
  Mail,
  Phone,
  MapPin,
  Github,
  Linkedin,
  MessageSquare,
  CheckCircle,
  AlertCircle,
} from "lucide-react";
import { PROFILE } from "../data";

export function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [isSending, setIsSending] = useState(false);
  const isSendingRef = useRef(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "success" | "error" | null;
  }>({
    message: "",
    type: null,
  });
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) {
        clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const triggerToast = (message: string, type: "success" | "error") => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ message, type });
    toastTimerRef.current = setTimeout(
      () => {
        setToast({ message: "", type: null });
      },
      type === "error" ? 8000 : 5000
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendingRef.current || isSending) return;

    const trimmedName = formData.name.trim();
    const trimmedEmail = formData.email.trim();
    const trimmedSubject = formData.subject.trim();
    const trimmedMessage = formData.message.trim();

    if (!trimmedName) {
      triggerToast("Please enter your name.", "error");
      return;
    }
    if (!trimmedEmail) {
      triggerToast("Please enter your email address.", "error");
      return;
    }
    if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmedEmail)) {
      triggerToast("Please enter a valid email address.", "error");
      return;
    }
    if (!trimmedSubject) {
      triggerToast("Please enter a subject for your message.", "error");
      return;
    }
    if (!trimmedMessage) {
      triggerToast("Please write a message to send.", "error");
      return;
    }

    isSendingRef.current = true;
    setIsSending(true);

    try {
      const res = await fetch("/api/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from_name: trimmedName,
          from_email: trimmedEmail,
          subject: trimmedSubject,
          message: trimmedMessage,
        }),
      });

      const data = await res.json().catch(() => null);

      if (!res.ok || !data?.success) {
        throw new Error(
          data?.error ||
            `Failed to send message (HTTP ${res.status}). Please email ${PROFILE.email} directly.`
        );
      }

      triggerToast("Message sent! Alvia will reply to your email soon.", "success");

      setFormData({
        name: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : `Could not send message. Please email ${PROFILE.email} directly.`;
      console.error("Contact submission error:", err);
      triggerToast(errorMessage, "error");
    } finally {
      isSendingRef.current = false;
      setIsSending(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10 relative">
      {/* Toast alert system */}
      {toast.type && (
        <div
          id="toast"
          role="alert"
          className={`fixed bottom-6 right-6 z-50 max-w-sm flex items-center gap-2.5 px-4.5 py-3.5 rounded-2xl shadow-xl border leading-relaxed text-xs transition duration-300 bg-[var(--bg-inner)] ${
            toast.type === "success"
              ? "border-[var(--accent-secondary)] text-[var(--accent-ink)]"
              : "border-rose-500/40 text-rose-500"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle className="w-5 h-5 flex-shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
          )}
          <span className="font-medium">{toast.message}</span>
        </div>
      )}

      {/* Page Header Titles */}
      <div className="space-y-3 text-center md:text-left">
        <h2 className="font-display font-bold text-2xl tracking-tight text-[var(--text)]">
          Get in Touch
        </h2>
        <p className="text-[var(--text-secondary)] text-xs md:text-sm max-w-xl leading-relaxed">
          Recruiters and hiring managers looking for talent in Data Analytics, Data Science, Machine Learning, and AI Engineering are welcome to connect directly with {PROFILE.name} via email, phone, LinkedIn, GitHub, or the contact form below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        {/* Left Side: Direct Details Cards */}
        <div className="md:col-span-5 space-y-4">
          <div className="bento-card rounded-3xl p-5 flex items-center gap-4 bg-[var(--bg-inner)]">
            <div className="p-3 rounded-2xl bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)]">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold tracking-wider block uppercase">
                DIRECT EMAIL
              </span>
              <a
                href={`mailto:${PROFILE.email}`}
                className="text-xs md:text-sm font-semibold text-[var(--text)] hover:text-[var(--accent-ink)] transition break-all"
              >
                {PROFILE.email}
              </a>
            </div>
          </div>

          <div className="bento-card rounded-3xl p-5 flex items-center gap-4 bg-[var(--bg-inner)]">
            <div className="p-3 rounded-2xl bg-[var(--hover-bg)] text-[var(--accent-secondary)] border border-[var(--border)]">
              <Phone className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold tracking-wider block uppercase">
                PHONE
              </span>
              <a
                href={PROFILE.phoneHref}
                className="text-xs md:text-sm font-semibold text-[var(--text)] hover:text-[var(--accent-ink)] transition"
              >
                {PROFILE.phone}
              </a>
            </div>
          </div>

          <div className="bento-card rounded-3xl p-5 flex items-center gap-4 bg-[var(--bg-inner)]">
            <div className="p-3 rounded-2xl bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)]">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold tracking-wider block uppercase">
                LOCATION
              </span>
              <span className="text-xs md:text-sm font-semibold text-[var(--text)]">
                {PROFILE.location}
              </span>
            </div>
          </div>

          <div className="bento-card rounded-3xl p-5 flex items-center gap-4 bg-[var(--bg-inner)]">
            <div className="p-3 rounded-2xl bg-[var(--hover-bg)] text-[var(--accent-secondary)] border border-[var(--border)]">
              <Linkedin className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold tracking-wider block uppercase">
                LINKEDIN
              </span>
              <a
                href={PROFILE.linkedinUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs md:text-sm font-semibold text-[var(--text)] hover:text-[var(--accent-ink)] transition break-all"
              >
                {PROFILE.linkedinDisplay}
              </a>
            </div>
          </div>

          <div className="bento-card rounded-3xl p-5 flex items-center gap-4 bg-[var(--bg-inner)]">
            <div className="p-3 rounded-2xl bg-[var(--hover-bg)] text-[var(--accent-ink)] border border-[var(--border)]">
              <Github className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-[var(--text-secondary)] font-bold tracking-wider block uppercase">
                GITHUB
              </span>
              <a
                href={PROFILE.githubUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs md:text-sm font-semibold text-[var(--text)] hover:text-[var(--accent-ink)] transition"
              >
                {PROFILE.githubDisplay}
              </a>
            </div>
          </div>
        </div>

        {/* Right Side: Message Submission Form Box */}
        <div className="md:col-span-7 bento-card rounded-3xl p-6.5 bg-[var(--bg-inner)] space-y-5">
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
            <MessageSquare className="w-4.5 h-4.5 text-[var(--accent-ink)]" />
            <h3 className="font-display font-semibold text-sm tracking-tight text-[var(--text)]">
              Send a direct message
            </h3>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs font-mono">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="c-name"
                  className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest block"
                >
                  Your Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Your full name"
                  required
                  disabled={isSending}
                  className="w-full bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 rounded-xl text-xs font-sans text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent)] transition disabled:opacity-60"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="c-email"
                  className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest block"
                >
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="name@company.com"
                  required
                  disabled={isSending}
                  className="w-full bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 rounded-xl text-xs font-sans text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent)] transition disabled:opacity-60"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="c-subject"
                className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest block"
              >
                Subject *
              </label>
              <input
                id="c-subject"
                type="text"
                name="subject"
                value={formData.subject}
                onChange={handleInputChange}
                placeholder="Role inquiry, collaboration, or project question"
                required
                disabled={isSending}
                className="w-full bg-[var(--bg)] border border-[var(--border)] px-3 py-2.5 rounded-xl text-xs font-sans text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent)] transition disabled:opacity-60"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="c-msg"
                className="text-[10px] font-bold text-[var(--text-secondary)] uppercase tracking-widest block"
              >
                Message *
              </label>
              <textarea
                id="c-msg"
                name="message"
                value={formData.message}
                onChange={handleInputChange}
                rows={5}
                placeholder="Write a message about a Data Analytics, Data Science, Machine Learning, or AI Engineering opportunity..."
                required
                disabled={isSending}
                className="w-full bg-[var(--bg)] border border-[var(--border)] px-3.5 py-3 rounded-xl text-xs font-sans text-[var(--text)] placeholder:text-[var(--text-secondary)]/60 focus:outline-none focus:border-[var(--accent)] resize-none leading-relaxed transition disabled:opacity-60"
              />
            </div>

            <button
              id="submit-form-btn"
              type="submit"
              disabled={isSending}
              className="sbtn w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-[var(--accent)] text-[var(--accent-fg)] text-xs font-semibold hover:opacity-90 active:scale-98 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-xs"
            >
              {isSending ? (
                <span>Sending Message...</span>
              ) : (
                <>
                  <span>Dispatch Message</span>
                  <Send className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
