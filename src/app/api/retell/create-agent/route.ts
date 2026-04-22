import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { provisionAgent } from '@/lib/retell';
import type { Business } from '@/types/database';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { businessId } = await request.json();

    // Fetch business data
    const { data: business, error: bizError } = await supabase
      .from('businesses')
      .select('*')
      .eq('id', businessId)
      .eq('user_id', user.id)
      .single();

    if (bizError || !business) {
      return NextResponse.json({ error: 'Business not found' }, { status: 404 });
    }

    // Provision the agent with Retell
    const result = await provisionAgent(business as unknown as Business);

    // Update business with agent details
    const { error: updateError } = await supabase
      .from('businesses')
      .update({
        retell_agent_id: result.agentId,
        agent_number: result.agentNumber,
      })
      .eq('id', businessId);

    if (updateError) {
      throw new Error(`Failed to update business: ${updateError.message}`);
    }

    return NextResponse.json({
      success: true,
      data: {
        agentId: result.agentId,
        agentNumber: result.agentNumber,
      },
    });
  } catch (error) {
    console.error('Create agent error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to create agent' },
      { status: 500 }
    );
  }
}
