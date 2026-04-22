import { NextResponse } from 'next/server';
import { lookupCarrier } from '@/lib/twilio';

export async function POST(request: Request) {
  try {
    const { phone } = await request.json();

    if (!phone) {
      return NextResponse.json({ error: 'Phone number required' }, { status: 400 });
    }

    const carrier = await lookupCarrier(phone);

    return NextResponse.json({
      success: true,
      data: { carrier },
    });
  } catch (error) {
    console.error('Carrier lookup error:', error);
    return NextResponse.json(
      { error: 'Carrier lookup failed' },
      { status: 500 }
    );
  }
}
