import { ArrowUp } from "lucide-react";
import { profile } from "../data/data";

export default function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#07070b]/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-xs text-slate-300 sm:flex-row sm:px-6 lg:px-8">
        <p>
          © {new Date().getFullYear()} {profile.fullName}. Built with React,
          Tailwind CSS &amp; Framer Motion.
        </p>

        <a
          href="#top"
          className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium text-slate-300 transition hover:bg-white/[0.05] hover:text-violet-300"
        >
          <span>Back to top</span>
          <ArrowUp className="h-3.5 w-3.5" />
        </a>
      </div>
    </footer>
  );
}
