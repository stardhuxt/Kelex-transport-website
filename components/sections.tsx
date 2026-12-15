import Image from "next/image";
import type { MediaAsset, ServiceHighlight, SiteSection, UpdateItem } from "@/lib/db/types";
import { mediaUrl } from "@/lib/storage/media";
import { periodText, splitMetrics, valueText, type MetricRow } from "@/lib/metrics/display";
import { formatDate } from "@/lib/format";
import { ButtonLink } from "@/components/ui/button";
import { accent, accentByName, SERVICE_ACCENT } from "@/lib/brand";
import { ICONS, type IconName } from "@/components/icons";
import { STOP_COUNTRY } from "@/components/flags";
import { GalleryGrid, type GalleryPhoto } from "@/components/gallery-grid";
import { OLD_SITE_GALLERY } from "@/lib/content/gallery";
import { DeparturesBoard } from "@/components/departures-board";
import { ROUTES, type BusDeparture } from "@/lib/departures";

type MediaMap = Map<string, MediaAsset>;

function Eyebrow({ children, light }: { children?: string; light?: boolean }) {
  if (!children) return null;
  return (
    <p className={light ? "mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-white/85" : "mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-accent-strong"}>
      {children}
    </p>
  );
}

function Container({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-4 sm:px-6 ${className}`}>{children}</div>;
}

export function ImpactSection({ section, metrics }: { section: SiteSection; metrics: MetricRow[] }) {
  const { achievements, goals } = splitMetrics(metrics);
  if (achievements.length === 0 && goals.length === 0) return null;
  const b = section.body;
  return (
    <section className="relative overflow-hidden bg-card py-14 text-card-foreground" aria-labelledby="impact-heading">
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#eeb400]/10 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-[#1e88c7]/10 blur-3xl" />
      <Container className="relative">
        <Eyebrow>{b.eyebrow}</Eyebrow>
        <h2 id="impact-heading" className="text-3xl font-bold sm:text-4xl">
          {achievements.length > 0 ? "Kelex by the numbers" : b.heading}
        </h2>
        {achievements.length === 0 && b.text ? <p className="mt-3 max-w-2xl text-muted-foreground">{b.text}</p> : null}

        {achievements.length > 0 ? (
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {achievements.map((m, i) => {
              const a = accent(i);
              return (
                <li key={m.id} className="rounded-2xl p-5 shadow-sm" style={{ background: a.solid, color: a.on }}>
                  <p className="break-words font-display text-4xl font-semibold">{valueText(m)}</p>
                  <p className="mt-1.5 break-words font-medium">{m.label}</p>
                  <p className="mt-1 text-xs opacity-85">{periodText(m)}</p>
                </li>
              );
            })}
          </ul>
        ) : null}

        {goals.length > 0 ? (
          <div className="mt-10">
            {achievements.length > 0 ? <h3 className="mb-4 font-serif text-xl font-semibold">What we&apos;re working towards</h3> : null}
            <ol className={`grid gap-4 sm:grid-cols-2 ${goals.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
              {goals.map((g, i) => {
                const a = accent(i);
                return (
                  <li key={g.id} className="group relative overflow-hidden rounded-2xl border border-border bg-background p-6 transition-transform duration-300 hover:-translate-y-1">
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1.5" style={{ background: a.solid }} />
                    <span className="font-display text-4xl font-semibold" style={{ color: a.glow }} aria-hidden="true">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <p className="mt-3 text-base font-medium">
                      {g.label}
                      <span className="sr-only"> (goal, not yet a measured result)</span>
                    </p>
                  </li>
                );
              })}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">These are goals we&apos;re working towards, not numbers we&apos;ve reached yet.</p>
          </div>
        ) : null}
      </Container>
    </section>
  );
}

const SERVICE_ICON: Record<string, IconName> = {
  "comfortable-mini-buses": "bus",
  "affordable-prices": "price",
  "experienced-drivers": "driver",
  "smooth-border-processing": "border",
  "daily-weekly-trips": "calendar",
  "morning-evening-departures": "clock",
};

export function WhyUsSection({
  section,
  highlights,
  media,
}: {
  section: SiteSection;
  highlights: ServiceHighlight[];
  media: MediaMap;
}) {
  if (highlights.length === 0) return null;
  const b = section.body;
  return (
    <section id="why-us" className="bg-surface-0 py-14 text-white" aria-labelledby="why-us-heading">
      <Container>
        <Eyebrow light>{b.eyebrow}</Eyebrow>
        <h2 id="why-us-heading" className="text-3xl font-bold sm:text-4xl">{b.heading}</h2>
        {b.text ? <p className="mt-3 max-w-2xl text-white/80">{b.text}</p> : null}
        {/* Always the same three-across grid of compact boxes, whatever the
            count: adding or removing a box in the admin area just adds or
            removes one tile, and a part-filled last row stays left-aligned. */}
        <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((h, i) => {
            const a = h.accent ? accentByName(h.accent) : SERVICE_ACCENT[h.slug] ? accentByName(SERVICE_ACCENT[h.slug]) : accent(i);
            const iconName = (h.icon && h.icon in ICONS ? h.icon : SERVICE_ICON[h.slug] ?? "bus") as IconName;
            const img = h.image_asset_id ? media.get(h.image_asset_id) : undefined;
            const src = img?.rights_confirmed ? mediaUrl(img) : null;
            return (
              <li
                key={h.id}
                className="group relative flex flex-col overflow-hidden rounded-2xl shadow-md ring-1 ring-white/20"
                style={{ background: a.solid, color: a.on }}
              >
                {src ? (
                  <div className="relative h-36 w-full overflow-hidden">
                    <Image src={src} alt={img?.alt_text ?? ""} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                  </div>
                ) : null}
                <div className="relative flex flex-1 items-start gap-4 p-5">
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-black/15">
                    <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6">
                      <path d={ICONS[iconName]} stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h3 className="break-words font-display text-lg font-semibold uppercase leading-tight">{h.name}</h3>
                    <p className="mt-1.5 break-words text-sm leading-snug opacity-90">{h.summary}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

/** Country appended to an office's street address so the map embed centres on the right city. */
function officeCountry(officeName: string): string {
  return officeName.includes("Ghana") ? "Ghana" : "Nigeria";
}

/**
 * Office numbers are written the local way ("0246 907 866"). The link behind
 * each one dials the full international number, so it also works for a
 * passenger calling from the other country.
 */
function dialLink(phone: string, officeName: string): string {
  const digits = phone.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) return `tel:${digits}`;
  const code = officeCountry(officeName) === "Ghana" ? "+233" : "+234";
  return `tel:${code}${digits.replace(/^0/, "")}`;
}

export function AboutSection({ section }: { section: SiteSection }) {
  const b = section.body;
  return (
    <section id="route" className="relative overflow-hidden bg-secondary/60 py-14" aria-labelledby="about-heading">
      <Container>
        <div className="max-w-3xl">
          <Eyebrow>{b.eyebrow}</Eyebrow>
          <h2 id="about-heading" className="text-3xl font-bold sm:text-4xl">{b.heading}</h2>
          {b.text ? <p className="mt-4 text-foreground/90">{b.text}</p> : null}
        </div>
      </Container>

      {/* Route and offices get their own full-width rows below, instead of being
          squeezed into the text column above, so they get the room they need. */}
      {b.roadmap && b.roadmap.length > 0 ? (
        <Container className="mt-10">
          <p className="text-sm font-medium">Our route</p>
          <ol className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4" aria-label="Route, border to border">
            {b.roadmap.map((step) => {
              const stop = STOP_COUNTRY[step];
              return (
                <li
                  key={step}
                  className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-card-foreground shadow-sm"
                >
                  {stop ? (
                    <stop.Flag className="h-10 w-[60px] shrink-0 rounded-md shadow ring-1 ring-black/15 sm:h-12 sm:w-[72px]" />
                  ) : null}
                  <span className="min-w-0">
                    <span className="block text-lg font-semibold leading-tight sm:text-xl">{step}</span>
                    {stop ? <span className="block text-sm text-muted-foreground">{stop.country}</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-3 text-xs text-muted-foreground">
            We run this route both ways, every day.
            {b.also_serving && b.also_serving.length > 0 ? ` Also serving ${b.also_serving.join(", ")} within Nigeria.` : ""}
          </p>
        </Container>
      ) : null}

      {b.offices && b.offices.length > 0 ? (
        <Container className="mt-10">
          <p className="text-sm font-medium">Our offices</p>
          <dl className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {b.offices.map((office) => {
              const mapQuery = encodeURIComponent(`${office.address ?? office.name}, ${officeCountry(office.name)}`);
              return (
                <div key={office.name} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <iframe
                    title={`Map: ${office.name}`}
                    src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
                    className="h-40 w-full border-0 grayscale-[20%]"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                  <div className="p-4 text-sm">
                    <p className="flex items-center gap-2 font-semibold">
                      <span aria-hidden="true" className="h-2 w-2 rounded-full bg-accent" />
                      {office.name}
                    </p>
                    <div className="mt-2 space-y-1.5 text-foreground/80">
                      {office.address ? <p>{office.address}</p> : null}
                      {office.phones?.map((phone) => (
                        <p key={phone}>
                          <a href={dialLink(phone, office.name)} className="text-accent-strong hover:underline">
                            {phone}
                          </a>
                        </p>
                      ))}
                      {office.whatsapp ? (
                        <p>
                          <a
                            href={`https://wa.me/${office.whatsapp.replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-accent-strong hover:underline"
                          >
                            WhatsApp
                          </a>
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              );
            })}
          </dl>
        </Container>
      ) : null}
    </section>
  );
}

export function GallerySection({ section, photos }: { section: SiteSection; photos: MediaAsset[] | null }) {
  // The gallery is the admin Photos library: every approved photo, oldest
  // first, so adding or removing one there adds or removes one tile here.
  // Only if the library cannot be read at all (database unreachable) does it
  // fall back to the photos bundled with the site, so it never shows empty.
  const items: GalleryPhoto[] =
    photos === null
      ? OLD_SITE_GALLERY.map((p) => ({ id: `old-${p.file}`, src: `/gallery/${p.file}`, alt: p.alt, caption: p.caption }))
      : photos
          .filter((m) => m.rights_confirmed)
          .map((m) => ({ id: m.id, src: mediaUrl(m), alt: m.alt_text, caption: m.caption ?? null }));
  if (items.length === 0) return null;
  const b = section.body;
  return (
    <section id="gallery" className="py-14" aria-labelledby="gallery-heading">
      <Container>
        <Eyebrow>{b.eyebrow}</Eyebrow>
        <h2 id="gallery-heading" className="text-3xl font-bold sm:text-4xl">{b.heading}</h2>
        {b.text ? <p className="mt-3 max-w-2xl text-muted-foreground">{b.text}</p> : null}
        <GalleryGrid photos={items} />
      </Container>
    </section>
  );
}

export function UpdatesSection({ section, updates, media }: { section: SiteSection; updates: UpdateItem[]; media: MediaMap }) {
  const b = section.body;
  if (updates.length === 0) return null;
  return (
    <section className="bg-card py-14" aria-labelledby="updates-heading">
      <Container>
        <Eyebrow>{b.eyebrow}</Eyebrow>
        <h2 id="updates-heading" className="text-3xl font-bold sm:text-4xl">{b.heading}</h2>
        {b.text ? <p className="mt-3 max-w-2xl text-muted-foreground">{b.text}</p> : null}
        <ul className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {updates.map((n, i) => {
            const a = accent(i);
            const img = n.image_asset_id ? media.get(n.image_asset_id) : undefined;
            const src = img?.rights_confirmed ? mediaUrl(img) : null;
            return (
              <li key={n.id} className="relative flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
                {src ? (
                  <div className="relative aspect-[16/10]">
                    <Image src={src} alt={img?.alt_text ?? ""} fill sizes="(min-width: 1024px) 33vw, 100vw" className="object-cover" />
                  </div>
                ) : null}
                <div className="relative flex flex-1 flex-col p-6">
                  <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: a.solid }} />
                  <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: a.glow }}>
                    {n.category ?? "Notice"}
                    {n.story_date ? <span className="font-normal normal-case tracking-normal text-muted-foreground"> · {formatDate(n.story_date)}</span> : null}
                  </p>
                  <h3 className="mt-1 font-serif text-lg font-semibold">{n.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-muted-foreground">{n.summary}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}

export function GetInvolvedSection({ section, media }: { section: SiteSection; media: MediaMap }) {
  const b = section.body;
  const image = section.image_asset_id ? media.get(section.image_asset_id) : undefined;
  const src = image?.rights_confirmed ? mediaUrl(image) : null;
  return (
    <section id="contact" className="relative isolate overflow-hidden bg-surface-2 py-16 text-white" aria-labelledby="involved-heading">
      {src ? <Image src={src} alt="" fill sizes="100vw" className="-z-20 object-cover" /> : null}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-r from-surface-0/95 via-surface-0/80 to-surface-2/70" />
      <Container>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#ffd35c]">{b.eyebrow}</p>
        <h2 id="involved-heading" className="max-w-2xl text-3xl font-bold sm:text-5xl">{b.heading}</h2>
        {b.text ? <p className="mt-4 max-w-2xl text-white/90">{b.text}</p> : null}
        {b.items && b.items.length > 0 ? (
          <div className="mt-8 flex flex-wrap gap-3">
            {b.items.map((item) => (
              <ButtonLink key={`${item.label}-${item.href}`} href={item.href} variant="accent" size="lg" className="ring-1 ring-white/35">
                {item.label}
              </ButtonLink>
            ))}
          </div>
        ) : null}
        <p className="mt-8 flex flex-wrap gap-x-8 gap-y-2 text-sm text-white/85">
          <a href="https://facebook.com/kelextransport" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:underline">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8v3h2.7V21z" />
            </svg>
            Facebook: kelextransport
          </a>
          <a href="mailto:kelextransport@gmail.com" className="inline-flex items-center gap-2 hover:underline">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M3 6h18v12H3zM3 7l9 6 9-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            kelextransport@gmail.com
          </a>
        </p>
      </Container>
    </section>
  );
}

/** The sister-company advertisement from the old site (same owner as Kelex Transport). */
export function PartnerAdSection() {
  return (
    <section className="bg-surface-0 py-12 text-white" aria-label="Advertisement">
      <Container>
        <div className="relative rounded-2xl border border-white/15 bg-surface-1 p-6 sm:p-8">
          <span className="absolute -top-3 left-6 rounded-full border border-white/15 bg-surface-0 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em] text-white/75">
            Advertisement
          </span>
          <div className="flex flex-col gap-5 md:flex-row md:items-center">
            <span aria-hidden="true" className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#2e9e4f]/20 text-[#5fd484]">
              <svg width="26" height="26" viewBox="0 0 24 24" fill="none">
                <path d="M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4a2 2 0 001.8-3l-5-9V3M7.5 15h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-xl font-bold">Raph-Ranok Ghana Limited</h2>
              <p className="mt-1.5 text-sm leading-6 text-white/85">
                Scientific &amp; laboratory equipment and chemicals, serving schools, hospitals, and industries across
                Ghana since 2017. Also owned by the Kelex Transport team.
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <a
                href="https://raphranokghana.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-full bg-[#eeb400] px-5 text-sm font-semibold text-[#1a1200] hover:brightness-95"
              >
                Visit Site
              </a>
              <a
                href="https://wa.me/233244853583"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-11 items-center rounded-full border border-white/40 px-5 text-sm font-semibold text-white hover:bg-white/10"
              >
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}

/** Any extra section staff add through the admin portal renders as simple text. */
export function TextSection({ section, media }: { section: SiteSection; media: MediaMap }) {
  const b = section.body;
  const image = section.image_asset_id ? media.get(section.image_asset_id) : undefined;
  const src = image?.rights_confirmed ? mediaUrl(image) : null;
  return (
    <section className="py-14">
      <Container className={src ? "grid items-center gap-8 lg:grid-cols-2" : ""}>
        <div>
          <Eyebrow>{b.eyebrow}</Eyebrow>
          {b.heading ? <h2 className="text-3xl font-bold">{b.heading}</h2> : null}
          {b.text ? <p className="mt-3 max-w-2xl whitespace-pre-line text-foreground/90">{b.text}</p> : null}
          {b.cta_label && b.cta_href ? (
            <ButtonLink href={b.cta_href} className="mt-6">
              {b.cta_label}
            </ButtonLink>
          ) : null}
        </div>
        {src ? (
          <div className="relative aspect-[4/3] overflow-hidden rounded-xl">
            <Image src={src} alt={image?.alt_text ?? ""} fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          </div>
        ) : null}
      </Container>
    </section>
  );
}

export function DeparturesSection({
  section,
  departures,
  serverNow,
}: {
  section: SiteSection;
  departures: BusDeparture[];
  serverNow: number;
}) {
  const b = section.body;
  return (
    <section id="departures" className="scroll-mt-20 bg-background py-14 text-foreground" aria-labelledby="departures-heading">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Eyebrow>{b.eyebrow}</Eyebrow>
            <h2 id="departures-heading" className="text-3xl font-bold sm:text-4xl">{b.heading || "Today's Departures"}</h2>
            {b.text ? <p className="mt-3 max-w-2xl text-muted-foreground">{b.text}</p> : null}
          </div>
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-foreground ring-1 ring-border">
            <span aria-hidden="true" className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
            </span>
            Live board
          </p>
        </div>
        <DeparturesBoard departures={departures} serverNow={serverNow} />
        <p className="mt-5 text-xs text-muted-foreground">
          Times are local to each boarding point ({ROUTES.ng_gh.zoneName} for {ROUTES.ng_gh.from}, {ROUTES.gh_ng.zoneName} for {ROUTES.gh_ng.from}).
          Please arrive by the reporting time; buses leave on schedule.
        </p>
      </Container>
    </section>
  );
}
