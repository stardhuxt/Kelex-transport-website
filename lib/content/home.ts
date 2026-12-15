import "server-only";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ACCENTS } from "@/lib/brand";
import type { IconName } from "@/components/icons";
import type { ShowcaseSlide } from "@/components/hero-showcase";
import type { MediaAsset, ServiceHighlight, SiteSection, UpdateItem } from "@/lib/db/types";
import type { MetricRow } from "@/lib/metrics/display";
import { SHOW_FOR_MS, type BusDeparture } from "@/lib/departures";

/** Falls back to this when a table is briefly empty or unreachable, so the site never goes blank. */
import {
  FALLBACK_HIGHLIGHTS,
  FALLBACK_METRICS,
  FALLBACK_SECTIONS,
} from "@/lib/content/fallback";

// Every slide in the homepage slideshow shows the same mini-bus photo;
// only the words change from slide to slide.
const SLIDE_IMAGE = { src: "/images/hero-bus.jpg", alt: "A Kelex Transport mini-bus on the road" };

// The small waiting cards in the slideshow each get their own picture.
const CARD_IMAGE: Record<string, ShowcaseSlide["cardImage"]> = {
  // The whole route map, nothing cropped; the map's own navy fills the rest of the card.
  "why-us": { src: "/gallery/gallery-route-map.jpg", fit: "contain", position: "center top", background: "#1a1e52" },
  // Anchored to the top of the photo so the 3D Kelex signboard is what shows.
  about: { src: "/gallery/gallery-ghana-office.jpg", fit: "cover", position: "center 9%" },
  gallery: { src: "/gallery/on-the-highway.jpg", fit: "cover", position: "center" },
};

/** Where each non-hero slide's "See more" button scrolls to. */
const SLIDE_ANCHOR: Partial<Record<SiteSection["type"], string>> = {
  why_us: "/#why-us",
  about: "/#route",
  gallery: "/#gallery",
};

const SLIDE_ICON: Record<string, IconName> = {
  hero: "bus",
  why_us: "driver",
  about: "route",
  gallery: "calendar",
  impact: "price",
  updates: "calendar",
  get_involved: "phone",
  text: "bus",
  departures: "clock",
};

export type HomeContent = {
  sections: SiteSection[];
  bySlug: Map<string, SiteSection>;
  highlights: ServiceHighlight[];
  metrics: MetricRow[];
  updates: UpdateItem[];
  /** Every approved photo, in the order arranged on the admin Photos page. `null` means the photo library could not be read at all. */
  galleryPhotos: MediaAsset[] | null;
  media: Map<string, MediaAsset>;
  slides: ShowcaseSlide[];
  /** Buses saved in the last 24 hours, for the departure board. */
  departures: BusDeparture[];
  /** The server clock when the page was made, so the board's first paint matches. */
  serverNow: number;
};

export async function getHomeContent(): Promise<HomeContent> {
  // Built fresh for every visitor, so the departure board uses the current time.
  await connection();
  const supabase = await createClient();
  const serverNow = Date.now();

  const [sectionsRes, highlightsRes, metricsRes, updatesRes, mediaRes, departuresRes] = await Promise.all([
    supabase.from("site_sections").select("*").eq("published", true).order("position"),
    supabase
      .from("service_highlights")
      .select("*")
      .eq("published", true)
      .is("deleted_at", null)
      .order("position"),
    supabase.from("metrics").select("*").order("position"),
    supabase
      .from("update_items")
      .select("*")
      .eq("published", true)
      .is("deleted_at", null)
      .order("story_date", { ascending: false }),
    supabase
      .from("media_assets")
      .select("*")
      .eq("rights_confirmed", true)
      .is("deleted_at", null)
      // The order the admin arranged on the Photos page.
      .order("position", { ascending: true, nullsFirst: false })
      .order("created_at"),
    supabase
      .from("bus_departures")
      .select("*")
      // The database also hides anything older than 24 hours from visitors;
      // this keeps the same rule if that ever changes.
      .gt("updated_at", new Date(serverNow - SHOW_FOR_MS).toISOString())
      .order("depart_at"),
  ]);

  const sections: SiteSection[] = sectionsRes.data?.length ? sectionsRes.data : FALLBACK_SECTIONS;
  const highlights: ServiceHighlight[] = highlightsRes.data?.length ? highlightsRes.data : FALLBACK_HIGHLIGHTS;
  const metrics: MetricRow[] = metricsRes.data?.length ? metricsRes.data : FALLBACK_METRICS;
  const updates: UpdateItem[] = updatesRes.data ?? [];
  const galleryPhotos: MediaAsset[] | null = mediaRes.data ?? null;
  const departures: BusDeparture[] = departuresRes.data ?? [];

  const media = new Map<string, MediaAsset>((galleryPhotos ?? []).map((m) => [m.id, m]));
  const bySlug = new Map(sections.map((s) => [s.slug, s]));

  // The full-screen slideshow reuses the homepage sections themselves (hero,
  // why-us, about, gallery), each with its own photo, rather than keeping a
  // second, separately-edited copy of the same words.
  const slideTypes: SiteSection["type"][] = ["hero", "why_us", "about", "gallery"];
  const slides: ShowcaseSlide[] = sections
    .filter((s) => slideTypes.includes(s.type))
    .map((s, i) => {
      const accent = ACCENTS[i % ACCENTS.length];
      return {
        id: s.slug,
        eyebrow: s.body.eyebrow ?? "",
        cardTitle: s.body.heading ?? s.slug,
        title: s.body.heading ?? "",
        text: s.body.text,
        image: SLIDE_IMAGE,
        cardImage: CARD_IMAGE[s.slug],
        // The main slide carries the two buttons set in the admin area; the
        // other slides link down to their own section of the page.
        cta:
          s.type === "hero"
            ? s.body.cta_label && s.body.cta_href
              ? { label: s.body.cta_label, href: s.body.cta_href }
              : undefined
            : SLIDE_ANCHOR[s.type]
              ? { label: "See more", href: SLIDE_ANCHOR[s.type]! }
              : undefined,
        secondary:
          s.type === "hero" && s.body.secondary_label && s.body.secondary_href
            ? { label: s.body.secondary_label, href: s.body.secondary_href }
            : undefined,
        color: accent.solid,
        icon: SLIDE_ICON[s.type] ?? "bus",
      };
    });

  return { sections, bySlug, highlights, metrics, updates, galleryPhotos, media, slides, departures, serverNow };
}
