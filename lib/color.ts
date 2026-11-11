/**
 * Turns one admin-picked background colour (plus an optional accent) into a
 * full, legible palette for the "Custom" appearance theme. The admin only
 * ever chooses two colours; everything else (card, borders, muted text, the
 * right accent shade to put on top of a card, the always-dark surfaces used
 * by the hero/footer) is derived so the result is guaranteed readable no
 * matter which background colour they pick.
 */

export type HexColor = string;

const HEX_RE = /^#?([0-9a-fA-F]{6})$/;

/** Returns a clean "#rrggbb" string, or null if the input isn't a valid 6-digit hex colour. */
export function normalizeHex(input: string): HexColor | null {
  const m = HEX_RE.exec(input.trim());
  return m ? `#${m[1].toLowerCase()}` : null;
}

function hexToRgb(hex: HexColor): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): HexColor {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  const d = max - min;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r:
        h = ((g - b) / d) % 6;
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      default:
        h = (r - g) / d + 4;
    }
    h *= 60;
    if (h < 0) h += 360;
  }
  return [h, s * 100, l * 100];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  s /= 100;
  l /= 100;
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l - c / 2;
  let [r, g, b] = [0, 0, 0];
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

function hsl(h: number, s: number, l: number): HexColor {
  const clampedL = Math.max(0, Math.min(100, l));
  const clampedS = Math.max(0, Math.min(100, s));
  return rgbToHex(...hslToRgb(((h % 360) + 360) % 360, clampedS, clampedL));
}

// WCAG relative luminance + contrast ratio, used to pick whichever of
// black or white text actually reads better against a given surface —
// exact, rather than a brightness-threshold approximation, so it keeps
// picking the mathematically better option even for ambiguous mid-tones
// where a simple threshold can pick the wrong one.
function relativeLuminance(hex: HexColor): number {
  const [r, g, b] = hexToRgb(hex).map((c) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(a: HexColor, b: HexColor): number {
  const L1 = relativeLuminance(a);
  const L2 = relativeLuminance(b);
  const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
  return (hi + 0.05) / (lo + 0.05);
}

/** True when this surface needs light (near-white) text — i.e. white text reads better on it than black text does. */
function isDarkColor(hex: HexColor): boolean {
  return contrastRatio(hex, "#ffffff") >= contrastRatio(hex, "#000000");
}

export type DerivedPalette = Record<
  | "background"
  | "foreground"
  | "card"
  | "cardForeground"
  | "secondary"
  | "secondaryForeground"
  | "muted"
  | "mutedForeground"
  | "accent"
  | "accentForeground"
  | "accentStrong"
  | "destructive"
  | "border"
  | "ring"
  | "surface0"
  | "surface1"
  | "surface2",
  HexColor
>;

/**
 * Builds a full token set from one background colour and an optional accent
 * (defaults to the Kelex brand gold). The background's own hue and saturation
 * carry through to every derived surface, so the result still looks like one
 * deliberate colour scheme rather than a generic dark/light template.
 */
export function deriveCustomPalette(backgroundHex: HexColor, accentHex?: HexColor | null): DerivedPalette {
  const bg = normalizeHex(backgroundHex) ?? "#16364f";
  const accent = normalizeHex(accentHex ?? "") ?? "#eeb400";
  const [h, s, l] = rgbToHsl(...hexToRgb(bg));
  const dark = isDarkColor(bg);

  // Picks a near-white or near-black text colour for a given surface, from
  // THAT surface's own lightness — not a single light/dark flag for the
  // whole palette. Surfaces are elevated by different amounts below, so a
  // card can end up confidently light even when the page background it
  // sits on is a middling, ambiguous tone, and each needs its own call.
  function textFor(surfaceHex: HexColor): HexColor {
    const [sh, ss] = rgbToHsl(...hexToRgb(surfaceHex));
    return isDarkColor(surfaceHex) ? hsl(sh, Math.min(ss, 10), 97) : hsl(sh, Math.min(ss, 14), 7);
  }

  const background = bg;
  const foreground = textFor(background);

  // Card/secondary/muted are always a touch lighter than the page background
  // ("elevated"), matching the hand-tuned navy/forest/charcoal/bright
  // themes, where card sits ~5 lightness points above background whether
  // the scheme is dark or light. A flat +5 works fine for a background
  // that's confidently dark or light — but a background near the 50%
  // midpoint (a plain mid-grey, say) is too close to neutral for EITHER a
  // black or a white text colour to read well on a surface only 5 points
  // off it, so the lift grows the closer the background sits to that dead
  // centre, until the elevated surface is unambiguously light.
  const ambiguityBoost = Math.max(0, 40 - 2 * Math.abs(l - 50));
  const card = hsl(h, s, l + 5 + ambiguityBoost);
  const secondary = hsl(h, s, l + 3 + ambiguityBoost * 0.85);
  const muted = hsl(h, s * 0.7, l + 4 + ambiguityBoost * 0.85);

  const cardForeground = textFor(card);
  const secondaryForeground = textFor(secondary);
  const mutedIsDark = isDarkColor(muted);
  const [mh, ms] = rgbToHsl(...hexToRgb(muted));
  // Muted text is deliberately toned down from full contrast (it's for
  // secondary copy, not body text) but still keyed off muted's own tone.
  const mutedForeground = mutedIsDark ? hsl(mh, Math.min(ms, 20), 74) : hsl(mh, Math.min(ms, 20), 36);

  const border = hsl(h, s, dark ? l + 11 : l - 10);

  // The accent sits on a filled gold-ish box (accentForeground) and, separately,
  // as small text straight on the card (accentStrong) — those need different
  // contrast treatments, same as the four built-in themes.
  const accentForeground = isDarkColor(accent) ? "#ffffff" : "#1a1200";
  const cardIsLight = !isDarkColor(card);
  const [ah, as] = rgbToHsl(...hexToRgb(accent));
  const accentStrong = cardIsLight ? hsl(ah, Math.min(as, 90), 32) : hsl(ah, Math.min(as, 90), 68);

  const destructive = dark ? "#e23a5c" : "#c21f3f";
  const ring = accent;

  // Hero/footer/"why choose us" are always-dark full-bleed sections in every
  // theme, so the custom scheme gets its own dark family in the same hue
  // rather than borrowing an unrelated navy.
  const surface0 = hsl(h, s, 12);
  const surface1 = hsl(h, s, 20);
  const surface2 = hsl(h, s, 24);

  return {
    background,
    foreground,
    card,
    cardForeground,
    secondary,
    secondaryForeground,
    muted,
    mutedForeground,
    accent,
    accentForeground,
    accentStrong,
    destructive,
    border,
    ring,
    surface0,
    surface1,
    surface2,
  };
}
