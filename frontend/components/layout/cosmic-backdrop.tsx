import styles from "./orbits.module.css";
export function CosmicBackdrop() {
  return (
    <div className="cosmic-backdrop" aria-hidden="true">
      <div className={styles.sky}>
        <div className={styles.dust} />
        {[0, 1, 2].map(index => <span key={index} className={styles.meteor} />)}
      </div>
    </div>
  );
}
