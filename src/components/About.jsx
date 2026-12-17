import { motion } from "framer-motion";
import { GraduationCap, MapPin, Sparkles } from "lucide-react";
import { about } from "../data/data";
import SectionTitle from "./ui/SectionTitle";

export default function About() {
  return (
    <section id="about" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="About"
        title="Curious Mind, Practical Builder"
        subtitle="Combining a strong foundation in computer science with modern full-stack development and software engineering."
      />

      <div className="flex flex-col gap-8">
        {/* Bio + Interests */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="glass-card rounded-2xl p-6 sm:p-8"
        >
          <div className="space-y-4 text-base leading-relaxed text-slate-300">
            {about.bio.map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-8 border-t border-white/10 pt-6">
            <h3 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Areas of Curiosity</span>
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {about.interests.map((interest) => (
                <span
                  key={interest}
                  className="rounded-full bg-violet-500/10 px-3.5 py-1.5 text-xs font-medium text-violet-200 ring-1 ring-violet-500/25"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Education Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="glass-card rounded-2xl p-6 sm:p-8"
        >
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30">
              <GraduationCap className="h-5 w-5" />
            </div>

            <span className="mt-5 block text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">
              Education
            </span>

            <h3 className="mt-2 font-display text-xl font-semibold text-white">
              {about.education.degree}
            </h3>

            <p className="mt-2 text-sm font-medium text-slate-200">
              {about.education.institution}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-violet-400" />
                {about.education.location}
              </span>
              <span>•</span>
              <span>{about.education.year}</span>
            </div>

            {about.education.cgpa && (
              <div className="mt-4 inline-flex items-baseline gap-2 rounded-xl bg-violet-500/10 px-4 py-2 ring-1 ring-violet-500/25">
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-300">
                  CGPA
                </span>
                <span className="font-display text-lg font-semibold text-white">
                  {about.education.cgpa}
                </span>
              </div>
            )}

            <ul className="mt-6 space-y-2.5 border-t border-white/10 pt-5 text-sm text-slate-300">
              {about.education.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
