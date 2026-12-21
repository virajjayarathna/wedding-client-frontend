import type { ReactNode } from 'react';
import { Air, Table } from './scenery';
import styles from './envelope.module.css';

/**
 * Template 1 once it is open: the invitation stays on the table the envelope
 * lay on. The marble and roses lie under the page, the page itself is a long
 * sheet of stationery with roses tucked at its corners and gold garlands
 * between its sections, and candlelight and petals keep drifting over it all.
 *
 * Text never sits on the marble: every section keeps its own paper, so the
 * contrast-guarded inks still hold.
 *
 * The table and the air only come in once the envelope is open (`opened`):
 * until then the opening covers them and they would only cost frames.
 */
export function OpenedScene({ opened, children }: { opened: boolean; children: ReactNode }) {
  return (
    <div className={styles.setting}>
      {opened && (
        <span className={styles.settingTable}>
          <Table />
        </span>
      )}
      <div className={styles.sheet}>
        <span aria-hidden="true" className={styles.sheetRose} data-corner="top-left" />
        <span aria-hidden="true" className={styles.sheetRose} data-corner="top-right" />
        {children}
        <span aria-hidden="true" className={styles.sheetRose} data-corner="bottom-right" />
      </div>
      {opened && (
        <span aria-hidden="true" className={`${styles.air} ${styles.settingAir}`}>
          <Air />
        </span>
      )}
    </div>
  );
}
