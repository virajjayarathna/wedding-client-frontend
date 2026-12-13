import { describe, expect, it } from 'vitest';
import type { GuestDetails } from '@/domain/invite';
import { defaultRsvpValues, rsvpFormSchema, toRsvpRequest } from './schema';

const guest: GuestDetails = {
  id: 'g1',
  title: 'MR',
  isFamily: false,
  firstName: 'Nuwan',
  lastName: 'Silva',
  maxAttendants: 3,
  rsvpStatus: 'PENDING',
  attendingCount: null,
  dietaryNotes: null,
  rsvpSubmittedAt: null,
  firstRsvpContact: null,
  secondRsvpContact: null,
  tableName: null,
};

describe('rsvpFormSchema', () => {
  const schema = rsvpFormSchema(3);

  it('requires an answer', () => {
    const result = schema.safeParse({ attendingCount: 1, dietaryNotes: '', notes: '' });
    expect(result.success).toBe(false);
  });

  it("enforces the guest's attendee cap", () => {
    const result = schema.safeParse({ rsvpStatus: 'ATTENDING', attendingCount: 4, dietaryNotes: '', notes: '' });
    expect(result.success).toBe(false);
  });

  it('caps free text at 500 characters', () => {
    const result = schema.safeParse({ rsvpStatus: 'DECLINING', attendingCount: 1, dietaryNotes: '', notes: 'x'.repeat(501) });
    expect(result.success).toBe(false);
  });
});

describe('defaultRsvpValues', () => {
  it('prefills a previous answer, clamped to the cap', () => {
    const values = defaultRsvpValues({ ...guest, rsvpStatus: 'ATTENDING', attendingCount: 9, dietaryNotes: 'Vegetarian' });
    expect(values).toMatchObject({ rsvpStatus: 'ATTENDING', attendingCount: 3, dietaryNotes: 'Vegetarian' });
  });

  it('leaves the answer empty for a pending guest', () => {
    expect(defaultRsvpValues(guest).rsvpStatus).toBeUndefined();
  });
});

describe('toRsvpRequest', () => {
  it('drops headcount and dietary notes when declining', () => {
    expect(toRsvpRequest({ rsvpStatus: 'DECLINING', attendingCount: 2, dietaryNotes: 'Vegan', notes: 'Sorry!' })).toEqual({
      rsvpStatus: 'DECLINING',
      attendingCount: undefined,
      dietaryNotes: undefined,
      notes: 'Sorry!',
    });
  });

  it('keeps them when attending', () => {
    expect(toRsvpRequest({ rsvpStatus: 'ATTENDING', attendingCount: 2, dietaryNotes: 'Vegan', notes: '' })).toEqual({
      rsvpStatus: 'ATTENDING',
      attendingCount: 2,
      dietaryNotes: 'Vegan',
      notes: undefined,
    });
  });
});
