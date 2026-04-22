import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('forwarding_confirmed, forwarding_checked_at')
      .eq('user_id', user.id)
      .single();

    if (bizError || !business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    return NextResponse.json({
      confirmed: business.forwarding_confirmed,
      checkedAt: business.forwarding_checked_at,
    });
  } catch (error) {
    console.error('Verify forwarding error:', error);
    return NextResponse.json({ error: 'Verification check failed' }, { status: 500 });
  }
}
