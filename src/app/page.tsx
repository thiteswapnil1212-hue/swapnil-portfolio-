import Hero from "@/components/Hero";
import ProjectRing from "@/components/ProjectRing";
import { Contact, Direction, Identity, Pricing, SystemMap, Toolbox } from "@/components/Sections";

export default function Home() {
  return (
    <>
      <Hero />
      <Identity />
      <ProjectRing />
      <Toolbox />
      <SystemMap />
      <Direction />
      <Pricing />
      <Contact />
    </>
  );
}
