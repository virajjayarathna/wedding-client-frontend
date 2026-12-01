import { describe, expect, it } from 'vitest';
import { coupleNames, guestContacts, guestDisplayName, parentsLine } from './invite-model';

describe('guestDisplayName', () => {
  const base = { firstName: 'Nuwan', lastName: 'Silva', isFamily: false };

  it.each([
    ['MR', 'Mr. Nuwan Silva'],
    ['MR_AND_MRS', 'Mr. & Mrs. Nuwan Silva'],
    ['DR', 'Dr. Nuwan Silva'],
    ['BRIG_AND_MRS', 'Brig. and Mrs. Nuwan Silva'],
    ['Ven.', 'Ven. Nuwan Silva'],
  ])('title %s', (title, expected) => {
    expect(guestDisplayName({ ...base, title })).toBe(expected);
  });

  it('adds "and Family" for family invitations', () => {
    expect(guestDisplayName({ ...base, title: 'MR', isFamily: true })).toBe('Mr. Nuwan Silva and Family');
  });

  it('never doubles up "Family"', () => {
    expect(guestDisplayName({ ...base, title: 'FAMILY', isFamily: true })).toBe('The Silva Family');
  });

  it('does not resolve inherited object keys as titles', () => {
    expect(guestDisplayName({ ...base, title: 'constructor' })).toBe('constructor Nuwan Silva');
  });
});

describe('parentsLine', () => {
  it.each([
    ['Nimal Perera', 'Mr. & Mrs. Nimal Perera'],
    ['Mr. Nimal Perera', 'Mr. & Mrs. Nimal Perera'],
    ['mr nimal perera', 'Mr. & Mrs. nimal perera'],
    ['Dr. Nimal Perera', 'Dr. & Mrs. Nimal Perera'],
    ['Brig Nimal Perera', 'Brig. & Mrs. Nimal Perera'],
  ])('%s', (input, expected) => {
    expect(parentsLine(input)).toBe(expected);
  });
});

describe('coupleNames', () => {
  it('puts the bride first for a wedding and the groom first for a homecoming', () => {
    expect(coupleNames({ ceremonyType: 'WEDDING', brideName: 'R', groomName: 'K' })).toEqual(['R', 'K']);
    expect(coupleNames({ ceremonyType: 'HOME_COMING', brideName: 'R', groomName: 'K' })).toEqual(['K', 'R']);
  });
});

describe('guestContacts', () => {
  it('drops unassigned contacts', () => {
    const contact = { id: 'c1', name: 'Sunil', phone: '0771234567' };
    expect(guestContacts({ firstRsvpContact: null, secondRsvpContact: contact })).toEqual([contact]);
  });
});
