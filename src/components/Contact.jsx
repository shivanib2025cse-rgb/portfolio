import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Copy, Github, Linkedin, Mail, MapPin, Send } from "lucide-react";
import { contact } from "../data/data";
import SectionTitle from "./ui/SectionTitle";

export default function Contact() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [submitted, setSubmitted] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(contact.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${contact.email}`;
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${form.name}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    window.location.href = `mailto:${contact.email}?subject=${subject}&body=${body}`;
    setSubmitted(true);
    setForm({ name: "", email: "", message: "" });
  };

  return (
    <section id="contact" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Contact"
        title="Let's Connect"
        subtitle="Open to research collaborations in mathematics & AI, internships, and engineering projects."
      />

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Direct links */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="glass-card flex flex-col justify-between rounded-2xl p-6 sm:p-8 lg:col-span-5"
        >
          <div>
            <h3 className="font-display text-xl font-semibold text-white">
              Direct Channels
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Reach out via email or connect on LinkedIn and GitHub.
            </p>

            <div className="mt-6 space-y-4">
              <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-3.5">
                <a
                  href={`mailto:${contact.email}`}
                  className="flex min-w-0 items-center gap-3 text-sm text-slate-200 transition hover:text-violet-300"
                >
                  <Mail className="h-4 w-4 shrink-0 text-violet-400" />
                  <span className="truncate">{contact.email}</span>
                </a>
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  aria-label="Copy email address"
                  className="ml-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/[0.05] text-slate-300 transition hover:bg-violet-500/20 hover:text-violet-300"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-3.5 text-sm text-slate-300">
                <MapPin className="h-4 w-4 shrink-0 text-violet-400" />
                <span>{contact.location}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex items-center gap-3 border-t border-white/10 pt-6">
            <a
              href={contact.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-violet-500/40 hover:bg-violet-500/15 hover:text-white"
            >
              <Linkedin className="h-4 w-4 text-violet-400" />
              <span>LinkedIn</span>
            </a>

            <a
              href={contact.github}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-sm font-medium text-slate-200 transition hover:border-violet-500/40 hover:bg-violet-500/15 hover:text-white"
            >
              <Github className="h-4 w-4 text-violet-400" />
              <span>GitHub</span>
            </a>
          </div>
        </motion.div>

        {/* Contact Form */}
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-card rounded-2xl p-6 sm:p-8 lg:col-span-7"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
              >
                Name
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Your name"
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>

            <div>
              <label
                htmlFor="contact-email"
                className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
              >
                Email
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
                className="mt-2 w-full rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
              />
            </div>
          </div>

          <div className="mt-5">
            <label
              htmlFor="contact-message"
              className="block text-xs font-semibold uppercase tracking-[0.14em] text-slate-300"
            >
              Message
            </label>
            <textarea
              id="contact-message"
              rows={4}
              required
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              placeholder="Tell me about your research, project, or opportunity..."
              className="mt-2 w-full resize-none rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition focus:border-violet-500/60 focus:ring-2 focus:ring-violet-500/20"
            />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white shadow-glow transition hover:bg-violet-500"
            >
              <Send className="h-4 w-4" />
              <span>Send Message</span>
            </button>

            {submitted && (
              <p className="text-xs font-medium text-violet-300">
                Opening your email client with the drafted message.
              </p>
            )}
          </div>
        </motion.form>
      </div>
    </section>
  );
}
