import { motion } from "framer-motion";
import { ArrowUpRight, BookOpen } from "lucide-react";

export default function PaperCard({ paper, index = 0 }) {
  const isPublished = paper.status.toLowerCase() === "published";

  return (
    <motion.article
      initial={{ opacity: 0, y: 22 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.45, delay: index * 0.08 }}
      whileHover={{ y: -4 }}
      className="glass-card group flex flex-col justify-between rounded-2xl p-6"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ring-1 ${
              isPublished
                ? "bg-violet-500/15 text-violet-300 ring-violet-500/40"
                : "bg-amber-500/10 text-amber-300 ring-amber-500/30"
            }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                isPublished ? "bg-violet-400" : "bg-amber-400"
              }`}
            />
            {paper.status}
          </span>
          <span className="text-xs font-medium text-slate-400">
            {paper.year}
          </span>
        </div>

        <h3 className="mt-4 font-display text-lg font-semibold leading-snug text-white transition-colors group-hover:text-violet-300">
          {paper.title}
        </h3>

        <p className="mt-2 flex items-center gap-2 text-xs font-medium text-slate-400">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-violet-400" />
          <span>{paper.journal}</span>
        </p>

        {paper.summary && (
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            {paper.summary}
          </p>
        )}

        {paper.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5">
            {paper.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-md bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-300 ring-1 ring-white/10"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 border-t border-white/10 pt-4">
        <a
          href={paper.url || "#"}
          target={paper.url && paper.url !== "#" ? "_blank" : undefined}
          rel={paper.url && paper.url !== "#" ? "noopener noreferrer" : undefined}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-violet-400 transition-colors hover:text-violet-300"
        >
          <span>Read Paper</span>
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </a>
      </div>
    </motion.article>
  );
}
