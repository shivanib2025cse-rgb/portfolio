import { motion } from "framer-motion";
import { ExternalLink, FolderGit2, Github } from "lucide-react";

export default function ProjectCard({ project, index = 0 }) {
  const hasDemo = Boolean(project.demoUrl && project.demoUrl !== "#");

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
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400 ring-1 ring-violet-500/30">
            <FolderGit2 className="h-5 w-5" />
          </div>
        </div>

        <h3 className="mt-5 font-display text-xl font-semibold text-white transition-colors group-hover:text-violet-300">
          {project.title}
        </h3>

        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {project.description}
        </p>

        <div className="mt-5 flex flex-wrap gap-2">
          {project.tech.map((item) => (
            <span
              key={item}
              className="rounded-md bg-violet-500/10 px-2.5 py-1 text-xs font-medium text-violet-200 ring-1 ring-violet-500/20"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4">
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-lg bg-white/[0.05] px-3.5 py-2 text-xs font-medium text-slate-200 ring-1 ring-white/10 transition hover:border-violet-500/40 hover:bg-violet-500/15 hover:text-white"
        >
          <Github className="h-3.5 w-3.5" />
          <span>GitHub</span>
        </a>

        {hasDemo ? (
          <a
            href={project.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-lg bg-violet-600 px-3.5 py-2 text-xs font-medium text-white shadow-glow-sm transition hover:bg-violet-500"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Live Demo</span>
          </a>
        ) : (
          <span
            title="Add demoUrl in src/data/data.js to enable"
            className="inline-flex cursor-default items-center gap-2 rounded-lg bg-white/[0.02] px-3.5 py-2 text-xs font-medium text-slate-500 ring-1 ring-white/5"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Live Demo</span>
          </span>
        )}
      </div>
    </motion.article>
  );
}
