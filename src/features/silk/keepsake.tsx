'use client';

import { Download, Loader2, Phone } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { InView, Monogram, shortDotDate, useSeen } from './ornaments';
import styles from './silk.module.css';

interface KeepsakeProps {
  wedding: WeddingInfo;
  contacts: RsvpContact[];
  onDownload: () => void;
  downloading: boolean;
}

/**
 * The sign-off: a sage "Save the date" card that turns over into view — the
 * date in tall numerals that rise one group at a time, a line in gold
 * script, the monogram writing itself in, their names, and a way to call —
 * then the card to keep, and a quiet strip to end the page.
 */
export function Keepsake({ wedding, contacts, onDownload, downloading }: KeepsakeProps) {
  const names = coupleNames(wedding);
  const ref = useSeen<HTMLDivElement>();
  const groups = shortDotDate(wedding.weddingDate).split(' . ');

  return (
    <>
      <section aria-labelledby="silk-keepsake" className={styles.section}>
        <div ref={ref} className={styles.keepsake}>
          <span aria-hidden="true" className={styles.keepsakeSheen} />
          <h2 id="silk-keepsake" className={styles.keepsakeOver}>
            Save the date
          </h2>
          <p className={styles.keepsakeDate}>
            {groups.map((group, index) => (
              <span key={index} className={styles.keepsakeGroup} style={{ '--i': index } as CSSProperties}>
                {index > 0 && <span className={styles.keepsakeDot}>.</span>}
                {group}
              </span>
            ))}
          </p>
          <p className={styles.keepsakeScript}>We can’t wait to celebrate with you!</p>
          <Monogram names={names} className={styles.keepsakeMonogram} />
          <p className={styles.keepsakeNames}>
            <span className="[overflow-wrap:anywhere]">{names[0]}</span> <span className={styles.keepsakeAmp}>&amp;</span>{' '}
            <span className="[overflow-wrap:anywhere]">{names[1]}</span>
          </p>
          {contacts.length > 0 && (
            <ul className={styles.keepsakeContacts}>
              {contacts.map((contact) => {
                const tel = telHref(contact.phone);
                return (
                  tel && (
                    <li key={contact.id}>
                      <a href={tel} className={styles.keepsakePhone}>
                        <Phone className="size-3.5" aria-hidden="true" />
                        <span>
                          Call {contact.name} <span className={styles.keepsakeNumber}>{contact.phone}</span>
                        </span>
                      </a>
                    </li>
                  )
                );
              })}
            </ul>
          )}
        </div>
        <InView className={cn(styles.rise, 'mt-7 flex justify-center')}>
          <button type="button" onClick={onDownload} disabled={downloading} className={cn(styles.pill, styles.pillCompact)}>
            {downloading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
            Download invitation card
          </button>
        </InView>
      </section>
      <footer className={styles.footer}>
        <Monogram names={names} className={styles.footerMonogram} />
        <p className={styles.footerLine}>With love, and gratitude for you</p>
      </footer>
    </>
  );
}
