import { HeroShowcase } from "@/components/hero-showcase";
import {
  AboutSection,
  DeparturesSection,
  GallerySection,
  GetInvolvedSection,
  ImpactSection,
  PartnerAdSection,
  TextSection,
  UpdatesSection,
  WhyUsSection,
} from "@/components/sections";
import { getHomeContent } from "@/lib/content/home";

// The homepage reads live content (and, via the Supabase server client,
// request cookies) on every request, so it can't be part of the static
// shell under Cache Components. This opts it into ordinary per-request
// rendering instead of requiring a Suspense boundary around everything.
export const instant = false;

export default async function Home() {
  const { sections, highlights, metrics, updates, galleryPhotos, media, slides, departures, serverNow } = await getHomeContent();

  return (
    <>
      <HeroShowcase slides={slides} />
      {/* Sections appear in the order set in the admin area. Hiding one there
          simply leaves it out; the rest close up around it. */}
      {sections.map((section) => {
        switch (section.type) {
          case "departures":
            return <DeparturesSection key={section.id} section={section} departures={departures} serverNow={serverNow} />;
          case "impact":
            return <ImpactSection key={section.id} section={section} metrics={metrics} />;
          case "why_us":
            return <WhyUsSection key={section.id} section={section} highlights={highlights} media={media} />;
          case "about":
            return <AboutSection key={section.id} section={section} />;
          case "gallery":
            return <GallerySection key={section.id} section={section} photos={galleryPhotos} />;
          case "updates":
            return <UpdatesSection key={section.id} section={section} updates={updates} media={media} />;
          case "get_involved":
            return <GetInvolvedSection key={section.id} section={section} media={media} />;
          case "text":
            return <TextSection key={section.id} section={section} media={media} />;
          default:
            // "hero" is the slideshow above.
            return null;
        }
      })}
      <PartnerAdSection />
    </>
  );
}
