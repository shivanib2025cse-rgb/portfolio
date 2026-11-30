import { projects } from "../data/data";
import ProjectCard from "./ui/ProjectCard";
import SectionTitle from "./ui/SectionTitle";

export default function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionTitle
        eyebrow="Projects"
        title="Selected Engineering Builds"
        subtitle="Systems spanning relational database engineering, multi-robot digital-twin simulations, and healthcare software."
      />

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {projects.map((project, index) => (
          <ProjectCard key={project.id} project={project} index={index} />
        ))}
      </div>
    </section>
  );
}
