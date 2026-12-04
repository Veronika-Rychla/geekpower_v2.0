/** A row of numbers with their labels, e.g. "12 Due · 5 New". Works on the server and in the browser. */
export function StatTiles({
  tiles,
}: {
  tiles: { label: string; value: string | number }[];
}) {
  return (
    <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {tiles.map((tile) => (
        <div
          key={tile.label}
          className="flex flex-col gap-0.5 rounded-xl bg-card p-3 text-card-foreground ring-1 ring-foreground/10"
        >
          <dt className="text-xs text-muted-foreground">{tile.label}</dt>
          <dd className="text-2xl font-semibold tabular-nums">{tile.value}</dd>
        </div>
      ))}
    </dl>
  );
}
