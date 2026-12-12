'use client';

import Image from 'next/image';
import { m, useReducedMotion, useScroll, useSpring, useTransform } from 'framer-motion';
import { FRAME_BOTTOM_SRC, FRAME_TOP_SRC } from './ornaments';
import styles from './enchanted.module.css';

/**
 * The floral frame: burgundy dahlias and peonies at the top and foot of the
 * screen, fixed behind the invitation while it scrolls over ivory paper, as
 * in the design. The two clusters drift apart a little as the guest reads on
 * and gently breathe; both still under reduced motion.
 */
export function FloralFrame() {
  const reduced = useReducedMotion();
  const { scrollY } = useScroll();
  const smooth = useSpring(scrollY, { stiffness: 80, damping: 24, mass: 0.6 });
  const topY = useTransform(smooth, [0, 2400], reduced ? [0, 0] : [0, -26], { clamp: true });
  const bottomY = useTransform(smooth, [0, 2400], reduced ? [0, 0] : [0, 22], { clamp: true });
  return (
    <div aria-hidden="true" className={styles.frame}>
      <m.div className={styles.frameTop} style={{ y: topY }}>
        <Image src={FRAME_TOP_SRC} alt="" width={1080} height={1000} sizes="(min-width: 30rem) 30rem, 100vw" className={styles.frameImage} />
      </m.div>
      <m.div className={styles.frameBottom} style={{ y: bottomY }}>
        <Image src={FRAME_BOTTOM_SRC} alt="" width={1080} height={1000} sizes="(min-width: 30rem) 30rem, 100vw" className={styles.frameImage} />
      </m.div>
      <span className={styles.frameHaze} />
    </div>
  );
}
