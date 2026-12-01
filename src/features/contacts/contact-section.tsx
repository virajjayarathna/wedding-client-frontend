import { MessageCircle, Phone } from 'lucide-react';
import type { RsvpContact } from '@/domain/invite';
import { Reveal } from '@/components/layout/reveal';
import { SectionHeading } from '@/components/layout/section-heading';
import { Button } from '@/components/ui/button';
import { telHref, whatsAppHref } from '@/lib/safe-url';

/** The (at most two) family contacts the admin assigned to this guest. */
export function ContactSection({ contacts }: { contacts: RsvpContact[] }) {
  if (contacts.length === 0) return null;

  return (
    <section aria-labelledby="contacts-title" className="section bg-background">
      <div className="section-inner">
        <SectionHeading id="contacts-title" eyebrow="Questions?" title="Get in touch" description="For anything about the day, please reach out to" />
        <ul className={`mx-auto grid max-w-3xl gap-5 ${contacts.length > 1 ? 'sm:grid-cols-2' : 'max-w-md'}`}>
          {contacts.map((contact, index) => {
            const tel = telHref(contact.phone);
            const whatsApp = whatsAppHref(contact.phone);
            return (
              <Reveal as="li" key={contact.id} delay={index * 0.08} className="rounded-xl border border-border bg-card p-6 text-center shadow-soft sm:p-8">
                <p className="font-heading text-xl text-foreground">{contact.name}</p>
                <p className="mt-1 text-sm tracking-wide text-muted-foreground">{contact.phone}</p>
                <div className="mt-6 grid grid-cols-2 gap-3">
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
