/**
 * Shapes for everything staff manage through the admin area. These mirror the
 * Postgres tables in supabase/schema.sql one for one, so a row fetched from
 * Supabase can be used directly as one of these types (snake_case columns,
 * matching the database, rather than renamed to camelCase).
 */

export type SectionBody = {
  eyebrow?: string;
  heading?: string;
  text?: string;
  cta_label?: string;
  cta_href?: string;
  secondary_label?: string;
  secondary_href?: string;
  /** Used by the "Who We Are" section */
  vision?: string;
  mission?: string;
  /** Route steps shown as joined pills, in order, e.g. ["Accra","Lomé","Cotonou","Lagos"] */
  roadmap?: string[];
  /** Nigerian interstate towns served beyond the main Lagos stop, shown under the route pills */
  also_serving?: string[];
  /** Real ticketing offices, shown on the "Who We Are" section */
  offices?: Array<{ name: string; address?: string; phones?: string[]; whatsapp?: string }>;
  /** Simple link list used by the "Book your trip" section */
  items?: Array<{ label: string; href: string }>;
  /** Extra photos for sections that show more than one (keyed by purpose) */
  slide_images?: Record<string, string | undefined>;
};

export type SiteSection = {
  id: string;
  slug: string;
  type:
    | "hero"
    | "impact"
    | "why_us"
    | "about"
    | "gallery"
    | "updates"
    | "get_involved"
    | "text"
    | "departures";
  position: number;
  published: boolean;
  image_asset_id: string | null;
  body: SectionBody;
  updated_at: string;
};

export type MediaAsset = {
  id: string;
  /** Path inside the "media" Supabase Storage bucket */
  storage_path: string;
  alt_text: string;
  caption: string | null;
  /** Only ever shown on the public site once this is true */
  rights_confirmed: boolean;
  width: number | null;
  height: number | null;
  /** Place in the gallery, 1 = first. Set by dragging photos in the admin Photos page. */
  position: number | null;
  /** When the photo was removed; it is deleted for good REMOVED_PHOTO_DAYS later. */
  deleted_at: string | null;
  created_at: string;
};

/** Days a removed photo waits in "Removed" before it is deleted for good. */
export const REMOVED_PHOTO_DAYS = 5;

export type Accent = "gold" | "green" | "blue" | "red" | "navy" | "teal";

/**
 * A "why choose Kelex" item. Maps to the style kit's FocusArea, renamed for
 * what it actually is on a transport site: one reason to travel with Kelex,
 * not a programme area.
 */
export type ServiceHighlight = {
  id: string;
  slug: string;
  name: string;
  summary: string;
  accent: Accent | null;
  icon: string | null;
  image_asset_id: string | null;
  position: number;
  published: boolean;
  deleted_at: string | null;
  /** Bullet list, e.g. specific amenities or terms for this highlight */
  details: string[];
};

/** A notice or update staff post, shown in the "Latest updates" section */
export type UpdateItem = {
  id: string;
  slug: string;
  title: string;
  summary: string;
  category: string | null;
  story_date: string | null;
  image_asset_id: string | null;
  published: boolean;
  deleted_at: string | null;
};

/** One choice in an admin photo picker's dropdown. */
export type ImageOption = { value: string; label: string; url?: string | null };

export type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: "admin" | "staff";
};

/** The site's active colour scheme, picked by staff from /admin/appearance. */
export type SiteTheme = "navy" | "forest" | "charcoal" | "bright" | "custom";

export type SiteSettings = {
  id: 1;
  theme: SiteTheme;
  /** Only set (and only used) when theme === "custom". The admin's chosen background colour, e.g. "#16364f". */
  custom_background: string | null;
  /** Only set (and only used) when theme === "custom". The admin's chosen accent colour, e.g. "#eeb400". */
  custom_accent: string | null;
  updated_at: string;
};
