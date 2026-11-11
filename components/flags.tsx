/**
 * Country flags drawn as SVG, so they look the same on every device.
 * (Flag emoji are not used: Windows shows them as two letters, e.g. "GH".)
 */

type FlagProps = { className?: string };

function star(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const radius = i % 2 === 0 ? r : r * 0.382;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    pts.push(`${(cx + radius * Math.cos(angle)).toFixed(2)},${(cy + radius * Math.sin(angle)).toFixed(2)}`);
  }
  return pts.join(" ");
}

function Frame({ label, className, children }: { label: string; className?: string; children: React.ReactNode }) {
  return (
    <svg viewBox="0 0 30 20" role="img" aria-label={label} className={className} preserveAspectRatio="xMidYMid slice">
      <title>{label}</title>
      {children}
    </svg>
  );
}

export function GhanaFlag({ className }: FlagProps) {
  return (
    <Frame label="Flag of Ghana" className={className}>
      <rect width="30" height="20" fill="#006b3f" />
      <rect width="30" height="13.34" fill="#fcd116" />
      <rect width="30" height="6.67" fill="#ce1126" />
      <polygon points={star(15, 10, 3.3)} fill="#000000" />
    </Frame>
  );
}

export function TogoFlag({ className }: FlagProps) {
  return (
    <Frame label="Flag of Togo" className={className}>
      <rect width="30" height="20" fill="#006a4e" />
      <rect y="4" width="30" height="4" fill="#ffce00" />
      <rect y="12" width="30" height="4" fill="#ffce00" />
      <rect width="12" height="12" fill="#d21034" />
      <polygon points={star(6, 6, 3.6)} fill="#ffffff" />
    </Frame>
  );
}

export function BeninFlag({ className }: FlagProps) {
  return (
    <Frame label="Flag of Benin" className={className}>
      <rect width="30" height="10" fill="#fcd116" />
      <rect y="10" width="30" height="10" fill="#e8112d" />
      <rect width="12" height="20" fill="#008751" />
    </Frame>
  );
}

export function NigeriaFlag({ className }: FlagProps) {
  return (
    <Frame label="Flag of Nigeria" className={className}>
      <rect width="30" height="20" fill="#008751" />
      <rect x="10" width="10" height="20" fill="#ffffff" />
    </Frame>
  );
}

/** Each route stop's flag and country, keyed by the stop name used in the route list. */
export const STOP_COUNTRY: Record<string, { country: string; Flag: (p: FlagProps) => React.ReactElement }> = {
  Accra: { country: "Ghana", Flag: GhanaFlag },
  Lome: { country: "Togo", Flag: TogoFlag },
  "Lomé": { country: "Togo", Flag: TogoFlag },
  Cotonou: { country: "Benin", Flag: BeninFlag },
  Lagos: { country: "Nigeria", Flag: NigeriaFlag },
};
