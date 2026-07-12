import { framedIconUrl, type HeroInvestment } from "@/lib/afkarena";

/**
 * Renders a hero's in-game tile straight from the CDN, built from its
 * investment state. Plain <img> keeps the scaffold dependency-light; swap for
 * next/image later (remotePatterns is already configured for the CDN).
 */
export function HeroIcon({
  investment,
  label,
  size = 96,
}: {
  investment: HeroInvestment;
  label?: string;
  size?: number;
}) {
  const src = framedIconUrl(investment);
  return (
    <div className="iconcell" style={{ width: size }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={label ?? `Unit ${investment.unitId}`} width={size} height={size} />
      {label ? <span>{label}</span> : null}
    </div>
  );
}
