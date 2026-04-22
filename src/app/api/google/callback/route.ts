import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { exchangeCode } from '@/lib/google-calendar';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');
    const stateParam = searchParams.get('state');
    const error = searchParams.get('error');

    if (error) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/calendar?error=${error}`
      );
    }

    if (!code || !stateParam) {
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/calendar?error=missing_params`
      );
    }

    // Decode state
    const state = JSON.parse(Buffer.from(stateParam, 'base64').toString());
    const { businessId } = state;

    // Exchange code for tokens
    const token = await exchangeCode(code);

    // Store tokens in business record (using admin client since callback has no session)
    const supabase = createAdminClient();
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        google_calendar_token: token as unknown as Record<string, unknown>,
      })
      .eq('id', businessId);

    if (updateError) {
      console.error('Failed to store calendar token:', updateError);
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/calendar?error=storage_failed`
      );
    }

    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/provisioning`
    );
  } catch (error) {
    console.error('Google callback error:', error);
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/onboarding/calendar?error=exchange_failed`
    );
  }
}
