import { motion } from "framer-motion";
import { Briefcase, Users } from "lucide-react";
import { experience } from "../data/data";
import SectionTitle from "./ui/SectionTitle";

export default function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Experience"
        title="Internship & Clubs"
        subtitle="Where I am learning by doing, inside and outside the classroom."
      />

      <div className="grid gap-6 md:grid-cols-2">
        {experience.map((item, idx) => {
          const Icon = item.type === "Internship" ? Briefcase : Users;
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="glass-card rounded-2xl p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30">
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold tracking-wide text-slate-300">
                  {item.period}
                </span>
              </div>

              <span className="mt-5 block text-xs font-semibold uppercase tracking-[0.18em] text-violet-400">
                {item.type}
              </span>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">
                {item.role}
              </h3>
              <p className="mt-1 text-sm font-medium text-slate-200">
                {item.organization}
              </p>
              <p className="mt-4 border-t border-white/10 pt-4 text-sm leading-relaxed text-slate-300">
                {item.description}
              </p>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
