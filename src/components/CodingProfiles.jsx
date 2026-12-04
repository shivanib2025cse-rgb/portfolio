import { motion } from "framer-motion";
import { ArrowUpRight, Code2, Github, Linkedin } from "lucide-react";
import { codingProfiles } from "../data/data";
import SectionTitle from "./ui/SectionTitle";

export default function CodingProfiles() {
  return (
    <section id="profiles" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Profiles"
        title="Social Media Platforms"
        subtitle="Connect with me and follow my work across platforms."
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {codingProfiles.map((item, idx) => {
          const icons = { github: Github, linkedin: Linkedin };
          const Icon = icons[item.id] || Code2;

          return (
            <motion.a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.45, delay: idx * 0.08 }}
              whileHover={{ y: -4 }}
              className="glass-card group flex items-start justify-between gap-4 rounded-2xl p-6"
            >
              <div className="flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30 transition group-hover:bg-violet-500/25">
                  <Icon className="h-6 w-6" />
                </div>

                <div>
                  <h3 className="font-display text-lg font-semibold text-white transition-colors group-hover:text-violet-300">
                    {item.platform}
                  </h3>
                  <p className="mt-0.5 font-mono text-sm text-violet-300">
                    @{item.handle}
                  </p>
                  <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                    {item.tagline}
                  </p>
                </div>
              </div>

              <ArrowUpRight className="h-5 w-5 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-violet-300" />
            </motion.a>
          );
        })}
      </div>
    </section>
  );
}
