'use client';

import { createBrowserClient } from '@supabase/ssr';
import { getPublicSupabaseConfig } from './public-env';
import type { Database } from './database.types';

export function createBrowserSupabaseClient() {
  const { url, publishableKey } = getPublicSupabaseConfig();
  return createBrowserClient<Database>(url, publishableKey);
}
