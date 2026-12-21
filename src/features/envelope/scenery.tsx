import styles from './envelope.module.css';

const LIGHTS = 9;
const PETALS = 7;

/** The table the envelope lies on: marble, a pool of light, roses at two corners. */
export function Table() {
  return (
    <span aria-hidden="true" className={styles.table}>
      <span className={styles.marble} />
      <span className={styles.pool} />
      <span className={`${styles.resting} ${styles.restingOne}`} />
      <span className={`${styles.resting} ${styles.restingTwo}`} />
      <span className={`${styles.resting} ${styles.restingThree}`} />
      <span className={`${styles.roses} ${styles.rosesTop}`} />
      <span className={`${styles.roses} ${styles.rosesFoot}`} />
    </span>
  );
}

/** Between the envelope and the lens: candlelight out of focus, petals coming down. */
export function Air() {
  return (
    <>
      {Array.from({ length: LIGHTS }, (_, i) => (
        <span key={`light-${i}`} className={styles.light} />
      ))}
      {Array.from({ length: PETALS }, (_, i) => (
        <span key={`petal-${i}`} className={styles.petal}>
          <span className={styles.petalTurn} />
        </span>
      ))}
    </>
  );
}
