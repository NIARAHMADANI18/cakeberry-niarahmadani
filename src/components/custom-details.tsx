interface Details {
  shape: string;
  size: string;
  flavor: string;
  frosting_color: string;
  frosting_type: string;
  toppings: string[];
  message: string;
  decorations: string[];
}

export function CustomDetails({ d }: { d: Details }) {
  const rows: [string, string][] = [
    ["Bentuk", d.shape],
    ["Ukuran", d.size],
    ["Rasa", d.flavor],
    ["Frosting", `${d.frosting_color} · ${d.frosting_type}`],
    ["Topping", d.toppings.length ? d.toppings.join(", ") : "-"],
    ["Dekorasi", d.decorations.length ? d.decorations.join(", ") : "-"],
    ["Tulisan", d.message ? `"${d.message}"` : "-"],
  ];
  return (
    <dl className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 rounded-2xl bg-accent/60 p-3 text-xs">
      {rows.map(([k, v]) => (
        <div key={k} className="contents">
          <dt className="font-bold text-accent-foreground">{k}</dt>
          <dd className="break-words text-foreground">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
