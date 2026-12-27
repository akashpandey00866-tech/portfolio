/**
 * Static CSS universe backdrop. It renders instantly, sits beneath the WebGL
 * canvas, and becomes the full experience whenever motion is disabled or
 * WebGL is unavailable.
 */
export function CosmicBackdrop() {
  return (
    <div className="cosmic-backdrop" aria-hidden="true">
      <span className="cosmic-backdrop__glow cosmic-backdrop__glow--a" />
      <span className="cosmic-backdrop__glow cosmic-backdrop__glow--b" />
      <span className="cosmic-backdrop__glow cosmic-backdrop__glow--c" />
      <span className="cosmic-backdrop__horizon" />
    </div>
  );
}
