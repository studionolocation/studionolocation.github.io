// Grana del prototipo (riga 51): rumore SVG in overlay al 3,5%.
const RUMORE =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function Grana() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[900] opacity-[.035] mix-blend-overlay"
      style={{ backgroundImage: RUMORE }}
    />
  );
}
