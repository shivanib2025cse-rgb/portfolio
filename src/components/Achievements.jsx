import { motion } from "framer-motion";
import { Award } from "lucide-react";
import { achievements } from "../data/data";
import SectionTitle from "./ui/SectionTitle";

export default function Achievements() {
  return (
    <section id="achievements" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Achievements"
        title="Awards, Certifications & Workshops"
        subtitle="Highlights from coding contests, certifications, workshops, hackathons, and AI summits."
      />

      <div className="relative ml-3 border-l border-violet-500/30 pl-8 sm:ml-4 sm:pl-10">
        <div className="space-y-8">
          {achievements.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              className="relative"
            >
              {/* Timeline node */}
              <span className="absolute -left-[41px] top-6 flex h-5 w-5 items-center justify-center rounded-full border border-violet-400/60 bg-[#07070b] shadow-glow-sm sm:-left-[49px]">
                <span className="h-2 w-2 rounded-full bg-violet-400" />
              </span>

              <div className="glass-card rounded-2xl p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-medium text-violet-300 ring-1 ring-violet-500/30">
                    <Award className="h-3.5 w-3.5" />
                    {item.category}
                  </span>
                  {item.year && (
                    <span className="text-xs font-semibold tracking-wide text-slate-300">
                      {item.year}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-lg font-semibold text-white">
                  {item.title}
                </h3>
                {item.organization && (
                  <p className="mt-1 text-xs font-medium text-violet-300/90">
                    {item.organization}
                  </p>
                )}
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  {item.description}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
