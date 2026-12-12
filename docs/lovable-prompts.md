# Lovable prompt: guest invite site redesign

Paste everything inside the block below into Lovable as a single message.

```text
Design a beautiful, mobile-first wedding invitation website. A guest opens a personal link from WhatsApp on their phone, opens a sealed envelope, and scrolls through their invitation. This is a visual design exercise: use hard-coded sample data. No backend, no login, no database.

STYLE
Luxury editorial stationery. It should feel like a printed invitation on thick paper: generous white space, elegant serif headings, one flowing script font only for the couple's names, hairline gold rules, small ornamental flourishes, soft paper surfaces with a subtle grain texture. Calm, romantic and refined, never flashy or "app-like". Design for a 375px phone first, then make it look great on desktop. Animations are slow and graceful. Only the envelope opening and the photo gallery get big signature animations; everything else just fades in gently on scroll. Use lucide icons, never emoji.

Fonts: Playfair Display (headings), Montserrat (body), Great Vibes (script names).
Default palette, "Classic Gold": gold #D4AF37, light gold #E6D5B8, ivory background #FDFBF7, warm section tint #F8F4EC, white cards, charcoal text #333230, muted brown #81705D, deep red wax seal #961111.
Use CSS variables for every colour and font. Add a small floating theme switcher (bottom-left corner) to preview these alternative palettes:
- Blush Rose: rose gold #B76E79 on soft pink #FFFAF9, Cormorant Garamond + Inter
- Emerald: deep green #1F7A5C on pale mint #F8FBF9
- Dusty Blue: slate blue #4A6D8C on cool white #F9FBFC, Cormorant Garamond + Inter
- Terracotta: burnt clay #C1663F on sand #FFFAF6, Lora headings
- Sage: muted olive #6E8B5E on oat #FAFBF8, Cormorant Garamond + Inter
- Plum: aubergine #6D3B6B on lilac white #FDFAFC
- Midnight & Champagne (dark): champagne #C8A96B on near-black #14161C, cards #232732, light text #F0EDE6, Cinzel headings
Text must stay clearly readable on every palette.

SAMPLE DATA
Bride Ruwanthi, groom Kasun. Wedding on a Saturday about 2 months from today, 10:00 AM. Venue: Cinnamon Grand Colombo, 77 Galle Road, Colombo 03. RSVP by one month from today.
Guest: "Mr. & Mrs. Nuwan Silva", may bring up to 3 people.
Parents: Mr. & Mrs. Sunil Fernando (bride's) and Mr. & Mrs. Nimal Perera (groom's).
Love story: "We met at university in Kandy and have been inseparable ever since."
Schedule: 9:30 AM Guests arrive (welcome drinks in the lobby) · 10:15 AM Poruwa ceremony · 12:30 PM Lunch & celebrations.
Contacts: Sunil Fernando 077 123 4567 · Nimal Perera +94 71 765 4321.
Photos: elegant Sri Lankan / romantic wedding photos from Unsplash: 1 wide cover, 1 portrait, 6 for the gallery.

PAGE, IN ORDER

1. Envelope welcome (full screen, shown first)
Small ornament, "A special invitation for", the guest's name large in the serif font, a thin divider. Below it, a large illustrated envelope in soft paper tones with side flaps, a triangular top flap and a glossy wax seal stamped with the monogram "RK". Gently pulsing "Tap to open" underneath. On tap: the flap swings open in 3D, a card slides up out of the envelope, then the whole screen fades and softly zooms away to reveal the invitation. Make it feel tactile and premium, with a soft shadow and a slight press-in on tap.

2. Hero
Full-screen cover photo with a slow parallax and a dark gradient so the white text reads well. Small caps "Together with their families", then the couple's names in big script stacked as "Ruwanthi / & / Kasun" (the "&" small and italic in the serif font), a short hairline, the date as "14 · 11 · 2026" with wide letter spacing, the venue name, and a glassy outlined pill "RSVP" button. A soft bouncing chevron hints at scrolling.

3. Invitation card
A centred printed card on white with a double inset gold border, paper grain and a lifted shadow. Top: circular "RK" monogram. Then, in small spaced capitals: "Mr. & Mrs. Sunil Fernando", "together with", "Mr. & Mrs. Nimal Perera", "request the honour of the presence of". Then the guest's name in serif between two gold hairlines, so it feels hand-addressed. Then "to celebrate the wedding of their daughter & son", the couple's names in script, a gold flourish, and three columns (stacked on mobile): Date / Time / Venue with tiny gold labels.

4. Countdown
Tinted section. Small gold label "Counting down", heading "Until we say I do". Four elegant tiles (Days, Hours, Minutes, Seconds) with large numerals, ticking live.

5. Our story
Small label "Our story", heading "How it began", centred narrow paragraph with a gold drop cap.

6. Photo gallery as a keepsake book
A hardcover photo book. Front cover: "RK" monogram, both names in script and "est. 2026". Then page spreads with photos (one page at a time on mobile, two-page spreads on desktop) and a realistic page-turn animation on swipe, on arrow buttons and on keyboard arrows. Page indicator "3 / 8".

7. When & where
Label "When & where", heading "The celebration". Desktop: the portrait photo in a framed 4:5 mat on the left; the details on the right with round outlined gold icons: date & time ("Saturday, 14 November 2026 · 10:00 AM onwards") and venue with address. Buttons: "Get directions" (solid), "Google Calendar" and "Apple / Outlook" (outlined).

8. Order of events
Tinted section, heading "Order of events". An elegant vertical timeline: a thin gold line fading at both ends, small diamond markers, times in gold on one side and event titles and descriptions on the other.

9. RSVP
Tinted section, heading "Kindly respond". A centred card with a calendar icon: "We hope you can join us", "Please reply by 14 October 2026", and a solid "Respond now" button.
Tapping any RSVP button opens a bottom sheet (a centred modal on desktop) titled "Will you join us?":
- two large selectable cards side by side: "Joyfully accepts / I'll be there" (check icon) and "Regretfully declines / I can't make it" (cross icon); the selected one glows softly in gold
- if accepting, smoothly reveal a guest counter (− 2 +, "up to 3 guests") and a "Dietary requirements" field
- "A note for the couple" text area
- full-width "Send response" button with a heart icon and a short loading state
After sending: a thank-you screen with a heart and a gold confetti burst, "Thank you! We can't wait to celebrate with you.", and a "Back to the invitation" button. The RSVP card on the page then changes to a green check, "You're attending" and "We've saved 2 seats for your party", with a "Change my response" button.

10. Get in touch
Heading "Get in touch", subtitle "For anything about the day, please reach out to". Two contact cards, each with a name, phone number, and "Call" and "WhatsApp" buttons.

11. Footer
"With love", the couple's names in script, the date. Leave extra space at the bottom.

FLOATING ACTION BAR
After the envelope opens, a glassy pill bar slides up at the bottom centre: Venue (map pin), Card (download icon, shows a "Preparing your invitation card…" toast), Music (play/pause), and a filled gold "RSVP" pill. Thumb-friendly and above the safe area on iPhone.

QUALITY BAR
Polished enough to ship. Consistent spacing rhythm, and every section starts with the same pattern: small gold label, serif heading, hairline ornament. Large comfortable tap targets, smooth on mobile, honours "reduce motion", and nothing overflows on a 375px screen, even with long names.
```
