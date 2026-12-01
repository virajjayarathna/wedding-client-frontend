import type { Metadata } from 'next';
import { getInvite } from '@/features/invite/get-invite.server';
import { fallbackMetadata, inviteMetadata } from '@/features/invite/metadata';
import { weddingThemeCss } from '@/lib/theme';
import { InviteView } from './invite-view';
import { InviteUnavailable } from './invite-unavailable';

export async function generateMetadata({ params }: PageProps<'/invite/[token]'>): Promise<Metadata> {
  const { token } = await params;
  const result = await getInvite(token);
  // Invalid/expired token or API down: generic card, never an error leak.
  return result.ok ? inviteMetadata(result.invite.wedding) : fallbackMetadata;
}

export default async function InvitePage({ params }: PageProps<'/invite/[token]'>) {
  const { token } = await params;
  const result = await getInvite(token);

  if (!result.ok) return <InviteUnavailable kind={result.kind} message={result.message} />;

  // Theme resolved on the server so the couple's palette is in the first
  // paint — no flash of the default gold before the client takes over.
  const themeCss = weddingThemeCss(result.invite.wedding);

  return (
    <>
      <style id="wedding-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      <InviteView token={token} invite={result.invite} />
    </>
  );
}
