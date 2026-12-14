import { About } from "@/components/sections/about";
import { BlogPreview } from "@/components/sections/blog-preview";
import { ContactSection } from "@/components/sections/contact-section";
import { Hero } from "@/components/sections/hero";
import { Journey } from "@/components/sections/journey";
import { ProjectsSection } from "@/components/sections/projects-section";
import { Skills } from "@/components/sections/skills";
import { Stats } from "@/components/sections/stats";
import { Team } from "@/components/sections/team";
import { VideoPreview } from "@/components/sections/video-preview";
import { getHome } from "@/lib/api";
import { withSamples } from "@/lib/sample-content";

/** / — every visible section in order, from one getHome() call. A section hidden in the dashboard comes back as null and is skipped (with its nav links). */
export default async function Home() {
  const {
    settings,
    hero,
    about,
    counters,
    skills,
    timeline,
    projects,
    team,
    posts,
    videos,
  } = withSamples(await getHome());
  return (
    <>
      {hero && (
        <Hero hero={hero} cv={about?.cv ?? null} />
      )}
      <Stats counters={counters} />
      {about && <About about={about} name={settings.siteName} />}
      <Skills skills={skills} />
      <Journey timeline={timeline} />
      <ProjectsSection projects={projects} />
      <Team team={team} />
      <BlogPreview posts={posts} />
      <VideoPreview videos={videos} />
      <ContactSection settings={settings} />
    </>
  );
}
