/**
 * Query keys shared across features. Kept here rather than in one feature
 * folder so e.g. the RSVP mutation can update the invite cache without
 * reaching into features/invite (eslint boundaries forbid that).
 */
export const queryKeys = {
  invite: (token: string) => ['invite', token] as const,
};
