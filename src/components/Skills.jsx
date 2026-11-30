import { motion } from "framer-motion";
import { skillGroups } from "../data/data";
import SectionTitle from "./ui/SectionTitle";

export default function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Skills"
        title="Technical Stack & Tools"
        subtitle="Core languages, machine learning libraries, databases, and developer tooling I use to build and research."
      />

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {skillGroups.map((group, idx) => (
          <motion.div
            key={group.category}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="glass-card rounded-2xl p-6"
          >
            <h3 className="font-display text-sm font-semibold uppercase tracking-[0.16em] text-violet-400">
              {group.category}
            </h3>

            <div className="mt-4 flex flex-wrap gap-2">
              {group.items.map((skill) => (
                <span
                  key={skill}
                  className="rounded-lg bg-white/[0.04] px-3 py-1.5 text-sm font-medium text-slate-200 ring-1 ring-white/10 transition hover:bg-violet-500/15 hover:text-violet-200 hover:ring-violet-500/40"
                >
                  {skill}
                </span>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
