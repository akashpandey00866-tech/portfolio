import styles from "./orbits.module.css";
export function CosmicBackdrop() {
  return (
    <div className="cosmic-backdrop" aria-hidden="true">
      <span className="cosmic-backdrop__glow cosmic-backdrop__glow--a" />
      <span className="cosmic-backdrop__glow cosmic-backdrop__glow--b" />
      <span className="cosmic-backdrop__glow cosmic-backdrop__glow--c" />
      <span className="cosmic-backdrop__horizon" />
      <div className={styles.sky}>
        <div className={styles.dust} />
        {[0, 1].map(side => (
          <div key={side} className={styles.system}>
            {[0, 1, 2].map(orbit => (
              <div key={orbit} className={styles.path}>
                <span className={styles.moon} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
