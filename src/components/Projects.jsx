import { projects } from "../data/data";
import ProjectCard from "./ui/ProjectCard";
import SectionTitle from "./ui/SectionTitle";

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Projects"
        title="Selected Engineering Builds"
        subtitle="Full-stack software backed by solid relational database engineering."
      />

      <div className="grid max-w-2xl gap-6">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}
