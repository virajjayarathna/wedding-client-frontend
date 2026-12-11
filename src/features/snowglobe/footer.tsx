'use client';

import { Download, Loader2, Phone } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { RsvpContact, WeddingInfo } from '@/domain/invite';
import { coupleNames } from '@/domain/invite-model';
import { telHref } from '@/lib/safe-url';
import { cn } from '@/lib/utils';
import { SnowGlobe, initials } from './ornaments';
import { gust } from './snowfall';
import styles from './snowglobe.module.css';

interface FooterProps {
  wedding: WeddingInfo;
  contacts: RsvpContact[];
  onDownload: () => void;
  downloading: boolean;
}

/** Back outside: the globe on its stand, ready to be shaken again. */
export function SnowglobeFooter({ wedding, contacts, onDownload, downloading }: FooterProps) {
  const names = coupleNames(wedding);
  const [shaking, setShaking] = useState(false);
  const timerRef = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const shake = () => {
    window.clearTimeout(timerRef.current);
    setShaking(true);
    gust();
    timerRef.current = window.setTimeout(() => setShaking(false), 900);
  };

  return (
    <footer className={styles.footer}>
      <div className={cn(styles.column, 'flex flex-col items-center text-center')}>
        <button type="button" onClick={shake} className={styles.footerGlobe} data-shaking={shaking}>
          <SnowGlobe monogram={initials(names)} className="w-44" />
          <span className={styles.globeLabel}>Make it snow again</span>
        </button>
        <p className="mt-10 text-[1.0625rem]">We can’t wait to see you.</p>
        <p className={cn(styles.script, names.join('').length > 24 ? 'text-[clamp(1.75rem,8vw,2.4rem)]' : 'text-[clamp(2.4rem,11vw,3.2rem)]', 'mt-2 [overflow-wrap:anywhere]')}>
          {names[0]} &amp; {names[1]}
        </p>
        <div className="mt-8 grid w-full gap-3">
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
      </div>
    </footer>
  );
}
