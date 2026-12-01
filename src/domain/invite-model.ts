import type { GuestDetails, RsvpContact, WeddingInfo } from '@/domain/invite';

/** Guest title codes the admin can pick, mapped to how they're printed. */
const TITLE_LABELS: Readonly<Record<string, string>> = {
  MR: 'Mr.',
  MRS: 'Mrs.',
  MR_AND_MRS: 'Mr. & Mrs.',
  MS: 'Ms.',
  DR: 'Dr.',
  FAMILY: 'The',
  MASTER: 'Master',
  BRIG: 'Brig.',
  BRIG_AND_MRS: 'Brig. and Mrs.',
  MAJ: 'Maj.',
};

function titleLabel(code: string): string {
  return Object.hasOwn(TITLE_LABELS, code) ? (TITLE_LABELS[code] ?? code) : code;
}

/** "Mr. & Mrs. Kasun Perera", "The Perera Family", "Dr. Nimal Silva and Family". */
export function guestDisplayName(guest: Pick<GuestDetails, 'title' | 'firstName' | 'lastName' | 'isFamily'>): string {
  const title = titleLabel(guest.title);
  const base =
    guest.title === 'FAMILY'
      ? `${title} ${guest.lastName} Family`
      : [title, guest.firstName, guest.lastName].filter(Boolean).join(' ');
  // "The Perera Family" already names the whole family.
  const withFamily = guest.isFamily && guest.title !== 'FAMILY' ? `${base} and Family` : base;
  return withFamily.replace(/\s+/g, ' ').trim();
}

const HONORIFIC = /^(mr|mrs|ms|miss|dr|prof|rev|hon|brig|maj|col|capt|gen|lt)\.?\s+/i;

/**
 * "Mr. & Mrs. Nimal Perera" for a parent named on the card. Admins type the
 * father's name with or without a title: "Nimal Perera", "Mr. Nimal Perera"
 * and "Dr. Nimal Perera" become "Mr. & Mrs. Nimal Perera" / "Dr. & Mrs.
 * Nimal Perera" — never "Mr. & Mrs. Mr. …".
 */
export function parentsLine(fatherName: string): string {
  const name = fatherName.trim();
  const match = HONORIFIC.exec(name);
  if (!match) return `Mr. & Mrs. ${name}`;
  const rest = name.slice(match[0].length);
  const title = match[1] ?? '';
  if (/^(mr|mrs|ms|miss)$/i.test(title)) return `Mr. & Mrs. ${rest}`;
  const pretty = title.charAt(0).toUpperCase() + title.slice(1).toLowerCase();
  return `${pretty}. & Mrs. ${rest}`;
}

/** Homecoming cards are the groom's side: groom first. Weddings: bride first. */
export function coupleNames(wedding: Pick<WeddingInfo, 'ceremonyType' | 'brideName' | 'groomName'>): [string, string] {
  return wedding.ceremonyType === 'HOME_COMING'
    ? [wedding.groomName, wedding.brideName]
    : [wedding.brideName, wedding.groomName];
}

export function guestContacts(guest: Pick<GuestDetails, 'firstRsvpContact' | 'secondRsvpContact'>): RsvpContact[] {
  return [guest.firstRsvpContact, guest.secondRsvpContact].filter((contact): contact is RsvpContact => contact !== null);
}
