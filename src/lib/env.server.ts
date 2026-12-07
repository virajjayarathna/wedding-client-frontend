import 'server-only';
import { z } from 'zod';
import { parseTemplateAssignments } from '@/domain/welcome-template';

// Server-only configuration. The 'server-only' import makes importing this
// from a client component a build error instead of a leaked value.
// NEXT_PUBLIC_* names are accepted as fallbacks so existing deployments keep
// working; no client code reads them any more.
const envSchema = z.object({
  API_BASE_URL: z.url(),
  SITE_URL: z.url(),
  INTERNAL_API_KEY: z.string().min(16).optional(),
});

const parsed = envSchema.safeParse({
  API_BASE_URL: process.env.API_BASE_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/v1',
  SITE_URL: process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://invite.colventra.xyz',
  INTERNAL_API_KEY: process.env.INTERNAL_API_KEY || undefined,
});

if (!parsed.success) {
  throw new Error(`Invalid server environment: ${parsed.error.message}`);
}

export const env = {
  apiBaseUrl: parsed.data.API_BASE_URL.replace(/\/+$/, ''),
  siteUrl: parsed.data.SITE_URL,
  internalApiKey: parsed.data.INTERNAL_API_KEY,
  /** WELCOME_TEMPLATES: `weddingSlug=template` pairs choosing each wedding's opening screen. */
  welcomeTemplates: parseTemplateAssignments(process.env.WELCOME_TEMPLATES),
  /** `?template=` preview switch is honoured in development (and on admin preview links). */
  allowTemplatePreview: process.env.NODE_ENV !== 'production',
};
