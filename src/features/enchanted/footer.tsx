'use client';

import { Download, Loader2, Phone, Sparkles } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { releaseButterflies } from './butterflies';
import { Divider, InView, OrdinalDate } from './ornaments';
import styles from './enchanted.module.css';

interface FooterProps {
  wedding: WeddingInfo;
  contacts: RsvpContact[];
  onDownload: () => void;
  downloading: boolean;
}

/** The sign-off: their names, a way to call, the card to keep, and a flock to set free. */
export function EnchantedFooter({ wedding, contacts, onDownload, downloading }: FooterProps) {
  const names = coupleNames(wedding);
  const release = (event: MouseEvent<HTMLButtonElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    releaseButterflies(box.left + box.width / 2, box.top);
    try {
      navigator.vibrate?.(10);
    } catch {
      /* some webviews throw instead of returning false */
    }
  };

  return (
    <footer className={styles.footer}>
      <InView className="flex flex-col items-center text-center">
        <p className={styles.eyebrow}>With love</p>
        <p className={cn(styles.footerNames, names.join('').length > 22 ? 'text-[clamp(1.9rem,8.5vw,2.4rem)]' : 'text-[clamp(2.5rem,11vw,3.2rem)]')}>
          <span className="[overflow-wrap:anywhere]">{names[0]}</span> <span className={styles.amp}>&amp;</span>{' '}
          <span className="[overflow-wrap:anywhere]">{names[1]}</span>
        </p>
        <OrdinalDate iso={wedding.weddingDate} className={styles.footerDate} />
        <Divider className="mt-5" />
        <p className={cn(styles.prose, styles.muted, 'mt-5')}>We can’t wait to celebrate with you.</p>
        {/* Hidden under reduced motion by CSS (never by markup: hydration). */}
        <button type="button" onClick={release} className={cn(styles.quiet, styles.release, 'mt-7')}>
          <Sparkles className="size-4" aria-hidden="true" />
          Set the butterflies free
        </button>
        <div className="mt-4 grid w-full gap-3">
          {contacts.map((contact) => {
            const tel = telHref(contact.phone);
            return (
              tel && (
                <a key={contact.id} href={tel} className={styles.quiet}>
                  <Phone className="size-4" aria-hidden="true" />
                  Call {contact.name}
                </a>
              )
            );
          })}
          <button type="button" onClick={onDownload} disabled={downloading} className={styles.quiet}>
            {downloading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : <Download className="size-4" aria-hidden="true" />}
            Download invitation card
          </button>
        </div>
      </InView>
    </footer>
  );
}
