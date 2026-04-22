import { createClient } from '@supabase/supabase-js';

// Service-role client for webhooks and cron jobs — bypasses RLS
// Not using Database generic since we handle types via explicit casts
export function createAdminClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );
}
