import AnimatedBackground from "./components/AnimatedBackground";
import StarEffects from "./components/StarEffects";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Experience from "./components/Experience";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Achievements from "./components/Achievements";
import CodingProfiles from "./components/CodingProfiles";
import Contact from "./components/Contact";
import Footer from "./components/Footer";

export default function App() {
  return (
    <div className="relative isolate min-h-screen overflow-x-hidden text-slate-100">
      <AnimatedBackground />
      <Navbar />
      <main>
        <Hero />
        <About />
        <Experience />
        <Skills />
        <Projects />
        <Achievements />
        <CodingProfiles />
        <Contact />
      </main>
      <Footer />
      {/* Star trail behind the cursor and star burst on click, above the content */}
      <StarEffects
        meteorsOn={false}
        className="pointer-events-none fixed inset-0 z-[60] h-full w-full"
      />
    </div>
  );
}
