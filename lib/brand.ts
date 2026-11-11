/**
 * Official identity. The emblem was cut from the signboard photo at the Accra office.
 * Do not recolour, stretch or redraw it.
 */
export const BRAND = {
  name: "KELEX TRANSPORT LTD",
  shortName: "Kelex",
  tagline: "Safe & Reliable Road Trips, Border to Border",
  logoSrc: "/brand/kelex-emblem-sm.png",
  logoFullSrc: "/brand/kelex-emblem.png",
  logoAlt: "Kelex Transport Ltd logo",
  headOffice: "Accra, Ghana",
} as const;

/**
 * Colours sampled from the logo and signage, used to make the homepage colourful.
 * `on` is the text colour to put on top of `solid` (a filled box in that colour).
 * `glow` is a lighter tint of the same colour, safe to use AS text or a thin
 * border directly on Kelex's dark navy page background (plain `solid` reads
 * fine for gold/green/blue/red/teal there, but navy itself would disappear
 * against a navy page, so every accent gets its own lightened `glow`).
 */
export const ACCENTS = [
  { name: "gold", solid: "#eeb400", glow: "#ffd35c", on: "#1a1200" },
  { name: "green", solid: "#2e9e4f", glow: "#6fd492", on: "#ffffff" },
  { name: "blue", solid: "#1e88c7", glow: "#6cc0ec", on: "#ffffff" },
  { name: "red", solid: "#c2143a", glow: "#f06a86", on: "#ffffff" },
  { name: "navy", solid: "#0e2c45", glow: "#7fa6c4", on: "#ffffff" },
  { name: "teal", solid: "#117d8a", glow: "#5fc3cf", on: "#ffffff" },
] as const;

export type Accent = (typeof ACCENTS)[number];

export function accent(i: number): Accent {
  return ACCENTS[((i % ACCENTS.length) + ACCENTS.length) % ACCENTS.length];
}

/** Each service keeps the same colour everywhere */
export const SERVICE_ACCENT: Record<string, Accent["name"]> = {
  "comfortable-mini-buses": "gold",
  "affordable-prices": "green",
  "experienced-drivers": "blue",
  "smooth-border-processing": "red",
  "daily-weekly-trips": "navy",
  "morning-evening-departures": "teal",
};

export function accentByName(name: string | undefined): Accent {
  return ACCENTS.find((a) => a.name === name) ?? ACCENTS[0];
}
