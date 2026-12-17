import type { CustomCakeConfig, Flavor, FrostingColor, Shape, Size } from "@/lib/custom-cake";

// Cake colors are the product's own (frosting, sponge, toppings), not theme colors.
const FROSTING: Record<FrostingColor, { top: string; side: string; ink: string }> = {
  Pink: { top: "#FFC7DC", side: "#F7A8C6", ink: "#8A2F57" },
  Purple: { top: "#D9C4F5", side: "#BFA2EA", ink: "#4B2A80" },
  White: { top: "#FFFFFF", side: "#EFE9F2", ink: "#6B4A8F" },
  Blue: { top: "#C9E4FB", side: "#A6CFF3", ink: "#2A4E80" },
  Cream: { top: "#FFF1D2", side: "#F5DFB0", ink: "#7A5520" },
};
const SPONGE: Record<Flavor, string> = {
  Chocolate: "#6B3F2A",
  Vanilla: "#F6DFA4",
  Strawberry: "#F29BB0",
  "Red Velvet": "#A8243A",
  Matcha: "#9DBF6A",
};
const DIMS: Record<Size, { w: number; h: number }> = {
  Small: { w: 132, h: 60 },
  Medium: { w: 166, h: 74 },
  Large: { w: 200, h: 88 },
};

type Pt = [number, number];

/** Outline of the cake's top face in unit coordinates (x in ±0.5), already flattened for a 3/4 view. */
function outline(shape: Shape, n = 72): Pt[] {
  const pts: Pt[] = [];
  if (shape === "Round") {
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      pts.push([0.5 * Math.cos(t), 0.3 * Math.sin(t)]);
    }
  } else if (shape === "Heart") {
    for (let i = 0; i < n; i++) {
      const t = (i / n) * Math.PI * 2;
      const x = (16 * Math.sin(t) ** 3) / 33;
      const y = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
      pts.push([x, ((y - 2.5) / 29) * 0.62]);
    }
  } else {
    const corners: Pt[] = [
      [-0.5, 0.28],
      [-0.37, -0.28],
      [0.37, -0.28],
      [0.5, 0.28],
    ];
    const per = n / 4;
    for (let c = 0; c < 4; c++) {
      const a = corners[c]!;
      const b = corners[(c + 1) % 4]!;
      for (let i = 0; i < per; i++) {
        const k = i / per;
        pts.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]);
      }
    }
  }
  return pts;
}

function Strawberry({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 14C-9 9-12 0-9-6c2-4 6-4 9-3 3-1 7-1 9 3 3 6 0 15-9 20Z" fill="#F0425C" stroke="#B3243B" strokeWidth="1.5" />
      <path d="M0-8c-3-4-7-4-9-2 2 3 5 4 9 2Zm0 0c3-4 7-4 9-2-2 3-5 4-9 2Z" fill="#6DBF62" stroke="#3F8F3A" strokeWidth="1.2" />
      <g fill="#FFE9A8">
        <circle cx="-4" cy="0" r="1" />
        <circle cx="3" cy="-1" r="1" />
        <circle cx="0" cy="6" r="1" />
      </g>
    </g>
  );
}

function Cherry({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-4C1-14 5-19 12-22" fill="none" stroke="#5E8F3A" strokeWidth="2" strokeLinecap="round" />
      <circle r="8" fill="#D81E3F" stroke="#9C1230" strokeWidth="1.5" />
      <circle cx="-3" cy="-3" r="2" fill="#FF9DB0" />
    </g>
  );
}

function Oreo({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cy="3" rx="10" ry="6.5" fill="#2B211F" />
      <ellipse cy="0.5" rx="10" ry="6.5" fill="#FFF8EE" />
      <ellipse cy="-2" rx="10" ry="6.5" fill="#3A2C29" stroke="#1F1716" strokeWidth="1" />
      <ellipse cy="-2" rx="5.5" ry="3.3" fill="none" stroke="#6A5550" strokeWidth="1" />
    </g>
  );
}

function Choco({ x, y, r }: { x: number; y: number; r: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r})`}>
      <rect x="-7" y="-6" width="14" height="11" rx="2.5" fill="#6B3F2A" stroke="#44251A" strokeWidth="1.2" />
      <path d="M-7-1h14M0-6v11" stroke="#8A5A40" strokeWidth="1" />
    </g>
  );
}

function Flower({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <circle key={a} cx={6 * Math.cos((a * Math.PI) / 180)} cy={6 * Math.sin((a * Math.PI) / 180)} r="4.6" fill="#FFFFFF" stroke="#E79AB8" strokeWidth="1" />
      ))}
      <circle r="3.2" fill="#FFD166" />
    </g>
  );
}

const SPRINKLE_COLORS = ["#FF8FB1", "#8FD3FF", "#FFD166", "#A98BE8", "#7EDCB0"];
const SPRINKLES: [number, number, number][] = [
  [-0.3, -0.05, 20], [-0.22, 0.1, -40], [-0.12, -0.14, 70], [-0.05, 0.14, 10], [0.04, -0.17, -20],
  [0.12, 0.12, 50], [0.2, -0.1, -60], [0.29, 0.04, 30], [-0.17, 0.0, 80], [0.02, 0.03, -10],
  [0.22, 0.14, 65], [-0.28, 0.13, -25], [0.1, -0.04, 35], [-0.08, -0.03, -70],
];

export function CakePreview({ config, className }: { config: CustomCakeConfig; className?: string }) {
  const { w, h } = DIMS[config.size];
  const unit = outline(config.shape);
  const frontY = Math.max(...unit.map((p) => p[1]));
  const cx = 160;
  const baseY = 268;
  const topY = baseY - h - frontY * w;
  const colors = FROSTING[config.frostingColor];
  const toPath = (scale = 1) =>
    "M" + unit.map(([x, y]) => `${(cx + x * w * scale).toFixed(1)} ${(topY + y * w * scale).toFixed(1)}`).join("L") + "Z";
  const d = toPath();
  const ring = (scale: number, count: number): Pt[] => {
    const out: Pt[] = [];
    for (let i = 0; i < count; i++) {
      const p = unit[Math.floor((i / count) * unit.length)]!;
      out.push([cx + p[0] * w * scale, topY + p[1] * w * scale]);
    }
    return out;
  };

  const hasRibbon = config.decorations.includes("Ribbon");
  const layers = [];
  for (let off = h; off >= 0; off -= 2) {
    const k = off / h;
    let fill = colors.side;
    if (k > 0.72) fill = SPONGE[config.flavor];
    else if (hasRibbon && k > 0.5 && k <= 0.64) fill = "#F06C9B";
    else if (config.frostingType === "Cream Cheese" && k < 0.2) fill = "#FFF8E8";
    layers.push(<path key={off} d={d} fill={fill} transform={`translate(0 ${off})`} />);
  }

  const on = (x: number, y: number): Pt => [cx + x * w, topY + (y + (config.shape === "Heart" ? 0.03 : 0)) * w];
  const k = w / 166;
  const message = config.message.trim();
  const textY = topY + frontY * w + h * 0.34;

  return (
    <svg viewBox="0 0 320 320" role="img" aria-label={`Preview kue ${config.size} ${config.shape} rasa ${config.flavor}`} className={className}>
      <ellipse cx={cx} cy={topY + h + 6} rx={w * 0.68} ry={w * 0.3 + 12} fill="#FFFFFF" stroke="#E4D3F3" strokeWidth="2" />
      <ellipse cx={cx} cy={topY + h + 10} rx={w * 0.56} ry={w * 0.25 + 4} fill="#EADCF7" opacity="0.7" />
      {layers}
      <path d={d} fill={colors.top} />
      {config.frostingType === "Buttercream" && (
        <path d={toPath(0.84)} fill="none" stroke="#FFFFFF" strokeOpacity="0.75" strokeWidth="3" strokeDasharray="2 7" strokeLinecap="round" />
      )}
      {config.frostingType === "Cream Cheese" && (
        <path d={toPath(0.8)} fill="#FFF8E8" opacity="0.85" />
      )}
      {config.frostingType === "Whipped Cream" &&
        ring(0.82, 12)
          .sort((a, b) => a[1] - b[1])
          .map(([x, y], i) => (
            <g key={i} transform={`translate(${x} ${y})`}>
              <circle r={9 * k} fill="#FFFDF7" stroke="#EADFD0" strokeWidth="1" />
              <circle cy={-4 * k} r={5.5 * k} fill="#FFFFFF" stroke="#EADFD0" strokeWidth="0.8" />
            </g>
          ))}
      {config.decorations.includes("Pearl") &&
        ring(0.96, 24).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r={3.2} fill="#FFFFFF" stroke="#D9C9EC" strokeWidth="1" />
        ))}
      {config.toppings.includes("Sprinkle") &&
        SPRINKLES.map(([x, y, r], i) => {
          const [px, py] = on(x, y * 0.9);
          return <rect key={i} x={-4} y={-1.4} width={8} height={2.8} rx={1.4} fill={SPRINKLE_COLORS[i % SPRINKLE_COLORS.length]} transform={`translate(${px} ${py}) rotate(${r})`} />;
        })}
      {config.decorations.includes("Character") && (
        <g transform={`translate(${on(0, -0.2)[0]} ${on(0, -0.2)[1] - 12}) scale(${k})`}>
          <circle cx="-11" cy="-13" r="6" fill="#FFF4E6" stroke="#B98A6A" strokeWidth="1.5" />
          <circle cx="11" cy="-13" r="6" fill="#FFF4E6" stroke="#B98A6A" strokeWidth="1.5" />
          <circle r="15" fill="#FFF4E6" stroke="#B98A6A" strokeWidth="1.5" />
          <circle cx="-5" cy="-2" r="1.8" fill="#4A2F25" />
          <circle cx="5" cy="-2" r="1.8" fill="#4A2F25" />
          <ellipse cy="4" rx="3" ry="2" fill="#E79AB8" />
          <circle cx="-9" cy="4" r="2.5" fill="#FFC2D4" />
          <circle cx="9" cy="4" r="2.5" fill="#FFC2D4" />
        </g>
      )}
      {config.toppings.includes("Chocolate") && (
        <>
          <Choco x={on(-0.26, -0.02)[0]} y={on(-0.26, -0.02)[1]} r={-18} />
          <Choco x={on(0.25, -0.05)[0]} y={on(0.25, -0.05)[1]} r={24} />
          <Choco x={on(0.02, 0.12)[0]} y={on(0.02, 0.12)[1]} r={8} />
        </>
      )}
      {config.toppings.includes("Oreo") && (
        <>
          <Oreo x={on(-0.13, -0.11)[0]} y={on(-0.13, -0.11)[1]} />
          <Oreo x={on(0.2, 0.08)[0]} y={on(0.2, 0.08)[1]} />
        </>
      )}
      {config.toppings.includes("Cherry") && (
        <>
          <Cherry x={on(0.1, -0.1)[0]} y={on(0.1, -0.1)[1]} />
          <Cherry x={on(-0.22, 0.07)[0]} y={on(-0.22, 0.07)[1]} />
        </>
      )}
      {config.toppings.includes("Strawberry") && (
        <>
          <Strawberry x={on(-0.07, -0.03)[0]} y={on(-0.07, -0.03)[1] - 6} s={1.05} />
          <Strawberry x={on(0.14, 0.03)[0]} y={on(0.14, 0.03)[1] - 6} s={0.95} />
          <Strawberry x={on(-0.02, 0.12)[0]} y={on(-0.02, 0.12)[1] - 6} s={0.9} />
        </>
      )}
      {config.decorations.includes("Flower") && (
        <>
          <Flower x={cx - w * 0.36} y={topY + h * 0.42 + w * 0.12} s={k} />
          <Flower x={cx + w * 0.36} y={topY + h * 0.42 + w * 0.12} s={k} />
          <Flower x={cx - w * 0.33} y={topY - w * 0.02} s={0.8 * k} />
        </>
      )}
      {message && (
        <text x={cx} y={textY} textAnchor="middle" fill={colors.ink} style={{ fontFamily: "var(--font-brand)" }} fontSize={Math.min(17, (w * 1.25) / Math.max(message.length, 6)) } >
          {message}
        </text>
      )}
      {hasRibbon && (
        <g transform={`translate(${cx} ${topY + frontY * w + h * 0.57}) scale(${k})`}>
          <path d="M0 0C-9-11-22-10-22-1s13 9 22 1Zm0 0C9-11 22-10 22-1S9 8 0 0Z" fill="#F06C9B" stroke="#C2457A" strokeWidth="1.5" />
          <path d="M-3 3l-7 13 7-3 3 5 3-5 7 3-7-13" fill="#F06C9B" stroke="#C2457A" strokeWidth="1.5" strokeLinejoin="round" />
          <circle r="4" fill="#FF9DBE" stroke="#C2457A" strokeWidth="1.5" />
        </g>
      )}
    </svg>
  );
}
