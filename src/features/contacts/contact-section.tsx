import { MessageCircle, Phone } from 'lucide-react';
import type { RsvpContact } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';
import { Button } from '@/components/ui/button';
import { telHref, whatsAppHref } from '@/lib/safe-url';

/** The (at most two) family contacts the admin assigned to this guest, as ruled rows. */
export function ContactSection({ contacts }: { contacts: RsvpContact[] }) {
  if (contacts.length === 0) return null;

  return (
    <section aria-labelledby="contacts-title" className="section bg-background">
      <div className="section-inner grid gap-x-16 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <SectionHeading id="contacts-title" title="Get in touch" description="For anything about the day, please reach out to" className="md:self-start" />
        <ul className="border-t border-border">
          {contacts.map((contact, index) => {
            const tel = telHref(contact.phone);
            const whatsApp = whatsAppHref(contact.phone);
            return (
              <Reveal
                as="li"
                variant="right"
                key={contact.id}
                delay={index * 0.08}
                className="flex flex-col gap-5 border-b border-border py-7 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-heading text-2xl text-foreground">{contact.name}</p>
                  <p className="mt-1 text-lg tabular-nums text-muted-foreground">{contact.phone}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:flex">
                  {tel && (
                    <Button asChild variant="outline" size="sm">
                      <a href={tel} aria-label={`Call ${contact.name}`}>
                        <Phone aria-hidden="true" />
                        Call
                      </a>
                    </Button>
                  )}
                  {whatsApp && (
                    <Button asChild variant="outline" size="sm">
                      <a href={whatsApp} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${contact.name}`}>
                        <MessageCircle aria-hidden="true" />
                        WhatsApp
                      </a>
                    </Button>
                  )}
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
