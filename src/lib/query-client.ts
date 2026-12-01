import { QueryClient, isServer } from '@tanstack/react-query';
import { isApiError } from './api-error';

export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // Server-rendered data is fresh on arrival; don't refetch it the
        // instant the page hydrates.
        staleTime: 60_000,
        // A guest returning to the tab may have RSVP'd on another device.
        refetchOnWindowFocus: true,
        // A 4xx won't fix itself on retry; a dropped mobile connection might.
        retry: (failureCount, error) => {
          if (isApiError(error) && error.status >= 400 && error.status < 500) return false;
          return failureCount < 2;
        },
      },
      // Never auto-retry a submission; the guest retries explicitly.
      mutations: { retry: false },
    },
  });
}

let browserQueryClient: QueryClient | undefined;

/**
 * Server: a fresh client per request (never share one guest's cache with
 * another). Browser: one client for the app's lifetime, so React suspending
 * during the initial render doesn't throw the cache away.
 */
export function getQueryClient(): QueryClient {
  if (isServer) return makeQueryClient();
  browserQueryClient ??= makeQueryClient();
  return browserQueryClient;
}
