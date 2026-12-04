import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ArrowRight, Download, Github, Sparkles } from "lucide-react";
import { contact, profile } from "../data/data";

function useTypingEffect(phrases, typingSpeed = 55, deletingSpeed = 30, pauseMs = 2200) {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const current = phrases[phraseIndex] || "";

    if (!deleting && charIndex === current.length) {
      const pause = setTimeout(() => setDeleting(true), pauseMs);
      return () => clearTimeout(pause);
    }

    if (deleting && charIndex === 0) {
      setDeleting(false);
      setPhraseIndex((prev) => (prev + 1) % phrases.length);
      return undefined;
    }

    const timeout = setTimeout(
      () => {
        setCharIndex((prev) => prev + (deleting ? -1 : 1));
      },
      deleting ? deletingSpeed : typingSpeed
    );

    return () => clearTimeout(timeout);
  }, [charIndex, deleting, phraseIndex, phrases, typingSpeed, deletingSpeed, pauseMs]);

  return (phrases[phraseIndex] || "").slice(0, charIndex);
}

export default function Hero() {
  const typedText = useTypingEffect(profile.typingPhrases);

  return (
    <section
      id="top"
      className="relative mx-auto flex min-h-[calc(100vh-4.5rem)] max-w-6xl items-center px-4 py-16 sm:px-6 lg:px-8"
    >
      <div className="grid w-full items-center gap-12 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-xs font-medium text-violet-300 shadow-glow-sm"
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>B.E. CSE (AI &amp; ML) · Rajalakshmi Engineering College</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            className="mt-6 font-display text-4xl font-bold tracking-tight text-white sm:text-6xl lg:text-7xl"
          >
            {profile.name}
            <span className="mt-2 block bg-gradient-to-r from-violet-300 via-violet-400 to-indigo-300 bg-clip-text text-xl font-medium tracking-normal text-transparent sm:text-2xl">
              {profile.fullName}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.16 }}
            className="mt-5 max-w-2xl text-lg leading-relaxed text-slate-300 sm:text-xl"
          >
            {profile.tagline}
          </motion.p>

          {/* Typing animation */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.24 }}
            className="mt-4 flex min-h-[2rem] items-center font-display text-base font-medium text-violet-300 sm:text-lg"
            aria-live="polite"
          >
            <span>{typedText}</span>
            <span className="ml-1 inline-block h-5 w-0.5 animate-pulse bg-violet-400" />
          </motion.div>

          {/* CTA buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.3 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#projects"
              className="group inline-flex items-center gap-2 rounded-xl bg-violet-600 px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition hover:bg-violet-500"
            >
              <span>View Projects</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </a>

            {profile.resumeUrl ? (
              <a
                href={profile.resumeUrl}
                download="Shivani_Balakathiresan_Resume.pdf"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white"
              >
                <Download className="h-4 w-4 text-violet-400" />
                <span>Download Resume</span>
              </a>
            ) : (
              <a
                href={contact.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.03] px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-violet-500/50 hover:bg-violet-500/10 hover:text-white"
              >
                <Github className="h-4 w-4 text-violet-400" />
                <span>View GitHub</span>
              </a>
            )}
          </motion.div>
        </div>

        {/* Orbital motif */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          aria-hidden="true"
          className="hidden justify-center lg:col-span-4 lg:flex"
        >
          <div className="relative flex h-72 w-72 items-center justify-center">
            <div className="absolute inset-0 rounded-full bg-violet-600/15 blur-3xl" />
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 28, repeat: Infinity, ease: "linear" }}
              className="absolute inset-2 rounded-full border border-dashed border-violet-500/35"
            />
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
              className="absolute inset-10 rounded-full border border-violet-400/25"
            />
            <div className="glass-card relative flex h-40 w-40 flex-col items-center justify-center rounded-full text-center shadow-glow">
              <span className="font-display text-2xl font-bold text-violet-300">
                {"</>"}
              </span>
              <span className="mt-1.5 text-[11px] uppercase tracking-[0.18em] text-slate-300">
                AI × Code
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
