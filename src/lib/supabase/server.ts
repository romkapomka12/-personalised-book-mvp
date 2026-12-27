import 'server-only';
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { getPublicSupabaseConfig } from './public-env';
import type { Database } from './database.types';

// User-session client for future Supabase Auth, never a privileged request writer.
// Auth routes/session refresh are intentionally outside v0.5.
export async function createServerSupabaseClient() {
  const { url, publishableKey } = getPublicSupabaseConfig();
  const cookieStore = await cookies();
  return createServerClient<Database>(url, publishableKey, {
    cookies: {
      getAll() { return cookieStore.getAll(); },
      setAll(values) {
        try { values.forEach(({ name, value, options }) => cookieStore.set(name, value, options)); }
        catch {
          // Server Components cannot write cookies. Future Auth must refresh
          // through a Route Handler/proxy, not trust an unrefreshed session.
        }
      },
    },
  });
}
