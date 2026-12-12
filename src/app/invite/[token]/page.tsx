import type { Metadata } from 'next';
import { HydrationBoundary, dehydrate } from '@tanstack/react-query';
import { getInvite } from '@/features/invite/get-invite.server';
import { fallbackMetadata, inviteMetadata } from '@/features/invite/metadata';
import { makeQueryClient } from '@/lib/query-client';
import { queryKeys } from '@/lib/query-keys';
import { isAdminPreviewToken, parseAdminPreviewOptions } from '@/domain/admin-preview';
import { resolveWelcomeTemplate } from '@/domain/welcome-template';
import { env } from '@/lib/env.server';
import { weddingThemeCss } from '@/lib/theme';
import { InviteView } from './invite-view';
import { InviteUnavailable } from './invite-unavailable';

export async function generateMetadata({ params }: PageProps<'/invite/[token]'>): Promise<Metadata> {
  const { token } = await params;
  const result = await getInvite(token);
  // Invalid/expired token or API down: generic card, never an error leak.
  return result.ok ? inviteMetadata(result.invite.wedding) : fallbackMetadata;
}

export default async function InvitePage({ params, searchParams }: PageProps<'/invite/[token]'>) {
  const { token } = await params;
  const result = await getInvite(token);

  if (!result.ok) return <InviteUnavailable kind={result.kind} message={result.message} />;

  // Theme resolved on the server so the couple's palette is in the first
  // paint — no flash of the default gold before the client takes over.
  const themeCss = weddingThemeCss(result.invite.wedding);

  // Opening screen (envelope / garden). Resolved here so the first paint is
  // already the right template. `?template=garden` previews a template in dev
  // and on admin preview links; real guest links only follow the config.
  const query = await searchParams;
  const { template } = query;
  const isAdminPreview = isAdminPreviewToken(token);
  const welcomeTemplate = resolveWelcomeTemplate({
    fromWedding: result.invite.wedding.welcomeTemplate,
    weddingSlug: result.invite.wedding.weddingSlug,
    assignments: env.welcomeTemplates,
    override: env.allowTemplatePreview || isAdminPreview ? template : undefined,
  });

  // Admin preview links (the Style tab's phone frame) may also set the guest
  // name and start muted. Real guest links ignore both.
  const preview = isAdminPreview
    ? { ...parseAdminPreviewOptions(query), parentOrigin: env.adminOrigin }
    : null;

  // Seed the client cache with the invite we already have: the client never
  // re-fetches on load (roadmap P1-7 — the payload used to be fetched twice).
  const queryClient = makeQueryClient();
  queryClient.setQueryData(queryKeys.invite(token), result.invite);

  return (
    <>
      <style id="wedding-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      <HydrationBoundary state={dehydrate(queryClient)}>
        <InviteView token={token} welcomeTemplate={welcomeTemplate} preview={preview} />
      </HydrationBoundary>
    </>
  );
}
