interface Props {
  zone: "red" | "yellow" | "green";
  label: string;
}

const zoneConfig = {
  red: {
    bg: "bg-red-500",
    text: "text-white",
    ring: "ring-red-200",
    glow: "shadow-red-200",
  },
  yellow: {
    bg: "bg-amber-400",
    text: "text-amber-950",
    ring: "ring-amber-200",
    glow: "shadow-amber-200",
  },
  green: {
    bg: "bg-emerald-500",
    text: "text-white",
    ring: "ring-emerald-200",
    glow: "shadow-emerald-200",
  },
};

export function ZoneBadge({ zone, label }: Props) {
  const cfg = zoneConfig[zone];
  return (
    <div
      className={`flex flex-col items-center justify-center w-44 h-44 rounded-full ${cfg.bg} ring-8 ${cfg.ring} shadow-xl ${cfg.glow}`}
    >
      <div
        className={`text-sm font-extrabold text-center px-3 leading-tight ${cfg.text}`}
      >
        {label}
      </div>
    </div>
  );
}
