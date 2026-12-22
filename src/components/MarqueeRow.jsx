import { memo } from "react";
import { techIcons, defaultTechIcon } from "../data/techIcons";

function MarqueeRow({ items = [], direction = "left", speed = 48 }) {
  if (!items.length) return null;

  return (
    <div
      className="marquee-shell overflow-hidden w-full"
      aria-hidden="true"
    >
      <div
        className={`marquee-track ${
          direction === "left" ? "marquee-left" : "marquee-right"
        }`}
        style={{ "--marquee-duration": `${speed}s` }}
      >
        <div className="marquee-group">
          {items.map((name, index) => (
            <TechChip key={`a-${name}-${index}`} name={name} />
          ))}
        </div>
        <div className="marquee-group">
          {items.map((name, index) => (
            <TechChip key={`b-${name}-${index}`} name={name} />
          ))}
        </div>
      </div>
    </div>
  );
}

const TechChip = memo(function TechChip({ name }) {
  const tech = techIcons[name] || defaultTechIcon;
  const Icon = tech.icon;

  return (
    <div className="glass pixel-border flex items-center gap-2.5 px-3.5 py-2 shrink-0 hover:border-emerald-glow/60 transition-colors">
      <Icon size={18} style={{ color: tech.color }} className="shrink-0" />
      <span className="text-xs font-body font-medium text-bone/90 whitespace-nowrap">
        {name}
      </span>
    </div>
  );
});

export default memo(MarqueeRow);
