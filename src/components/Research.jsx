import { motion } from "framer-motion";
import { Sigma } from "lucide-react";
import { research } from "../data/data";
import PaperCard from "./ui/PaperCard";
import SectionTitle from "./ui/SectionTitle";

export default function Research() {
  return (
    <section id="research" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Research Publications"
        title="Mathematics & Image Enhancement"
        subtitle="Investigating complex analysis and orthogonal polynomial bounds to improve low-light and biomedical image fidelity."
      />

      {/* Research Focus Highlight Banner */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.25 }}
        transition={{ duration: 0.45 }}
        className="mb-10 flex flex-col gap-4 rounded-2xl border border-violet-500/25 bg-violet-500/[0.06] p-6 sm:flex-row sm:items-center"
      >
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-500/20 text-violet-300 ring-1 ring-violet-500/40">
          <Sigma className="h-5 w-5" />
        </div>
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-violet-300">
            Primary Research Area
          </span>
          <p className="mt-1 text-sm leading-relaxed text-slate-300 sm:text-base">
            {research.topicArea}
          </p>
        </div>
      </motion.div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {research.papers.map((paper, index) => (
          <PaperCard key={paper.id} paper={paper} index={index} />
        ))}
      </div>
    </section>
  );
}
