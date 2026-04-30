import Link from 'next/link';
import Image from 'next/image';
import SplineHero from './SplineHero';

// ── Icons (Lucide-style, stroke 1.75, round caps) ────────────
function IconPhone({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
    </svg>
  );
}

function IconCalendar({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function IconMessageSquare({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}

function IconCheck({ size = 22, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}


export default function LandingPage() {
  return (
    <div style={{ background: '#0a0a1a', minHeight: '100vh', fontFamily: 'var(--font-body)' }}>

      {/* ── Nav ── */}
      <nav style={{ position: 'sticky', top: 0, zIndex: 20, background: 'rgba(10,10,26,0.72)', backdropFilter: 'blur(18px) saturate(140%)', borderBottom: '1px solid rgba(127,125,255,0.12)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Image src="/logo-white.png" alt="Dialtone" width={140} height={40} style={{ height: 32, width: 'auto' }} />
          <div style={{ display: 'flex', gap: 28, alignItems: 'center' }}>
            <a href="#how" style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: 400 }}>How it works</a>
            <a href="#pricing" style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: 400 }}>Pricing</a>
            <Link href="/login" style={{ color: 'rgba(255,255,255,0.65)', fontSize: 14, fontWeight: 400 }}>Sign in</Link>
            <Link href="/onboarding/account" style={{
              fontSize: 14, fontWeight: 500, color: '#0a0a1a', background: '#fff', borderRadius: 999,
              padding: '10px 18px', textDecoration: 'none',
            }}>
              Start free trial
            </Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section style={{ position: 'relative', height: '100vh', overflow: 'hidden' }}>
        {/* Spline background */}
        <SplineHero />
        {/* Content overlay */}
        <div style={{ position: 'relative', zIndex: 1, width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', textAlign: 'center', padding: '0 30px 30vh' }}>
          <div style={{ display: 'flex', gap: 30, alignItems: 'center' }}>
            <Link href="/onboarding/account" style={{
              fontSize: 16, fontWeight: 500, color: '#000',
              background: '#fff',
              borderRadius: 999, padding: '16px 28px', textDecoration: 'none',
              display: 'inline-block',
              animation: 'dt-fade-in 0.6s ease both',
              animationDelay: '0.45s',
            }}>
              Get started for free
            </Link>
            <a href="#how" style={{
              fontSize: 16, fontWeight: 400, color: '#fff',
              background: '#000', border: '1px solid rgba(255,255,255,0.2)',
              borderRadius: 999, padding: '16px 24px', textDecoration: 'none',
              display: 'inline-block',
              animation: 'dt-fade-in 0.6s ease both',
              animationDelay: '0.6s',
            }}>
              View Demo
            </a>
          </div>
        </div>
      </section>

      {/* ── White content area (overlaps hero bottom, covers "Built with Spline") ── */}
      <div style={{ position: 'relative', zIndex: 2, background: '#fff', marginTop: '-80px', borderRadius: '50px 50px 0 0' }}>

        {/* ── How It Works ── */}
        <section id="how" style={{ padding: '120px 32px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 72 }}>
              <div style={{ fontSize: 12, color: '#7F7DFF', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, fontWeight: 400 }}>How it works</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 52, color: '#0a0a1a', letterSpacing: '-1.4px', margin: 0, lineHeight: 1.05, fontWeight: 400 }}>
                From missed call to<br />booked job in 4 steps.
              </h2>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 20 }}>
              {[
                { n: '01', t: 'Call forwards to Dialtone', d: 'You set up once during onboarding. We give you a number and instructions for your carrier.' },
                { n: '02', t: 'AI answers in under 3 seconds', d: 'Your agent greets the caller with your business name, asks the right questions, handles the conversation.' },
                { n: '03', t: 'Job lands on your calendar', d: 'When the caller commits to a time, we create the event in Google Calendar with all the details attached.' },
                { n: '04', t: 'SMS summary hits your phone', d: "The moment the call ends you get a text: who called, what they need, when they're booked, quoted price." },
              ].map((s) => (
                <div key={s.n} style={{
                  padding: 28, borderRadius: 16,
                  background: 'linear-gradient(180deg, rgba(127,125,255,0.07), rgba(127,125,255,0.02))',
                  border: '1px solid rgba(127,125,255,0.15)',
                }}>
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: '#7F7DFF', marginBottom: 16, letterSpacing: 0.5 }}>{s.n}</div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#0a0a1a', lineHeight: 1.2, marginBottom: 12, letterSpacing: '-0.2px', fontWeight: 400 }}>{s.t}</div>
                  <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.55)', lineHeight: 1.55, fontWeight: 300 }}>{s.d}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Showcase band ── */}
        <section style={{ padding: '40px 32px' }}>
          <div style={{
            maxWidth: 1200, margin: '0 auto', padding: '64px 56px', borderRadius: 24,
            position: 'relative', overflow: 'hidden',
            background: 'linear-gradient(135deg, #533afd 0%, #7F7DFF 50%, #7DACFF 100%)',
            boxShadow: '0 40px 80px -30px rgba(83,58,253,0.5)',
          }}>
            <Image src="/logo-perspective.png" alt="" width={560} height={560} style={{ position: 'absolute', right: -80, top: -40, width: 560, opacity: 0.35, mixBlendMode: 'screen', pointerEvents: 'none' }} />
            <div style={{ position: 'relative', maxWidth: 620 }}>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.75)', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 18, fontWeight: 400 }}>Real numbers</div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 52, color: '#fff', letterSpacing: '-1.4px', margin: 0, lineHeight: 1.04, fontWeight: 400 }}>
                Contractors book <span style={{ color: '#0a0a1a' }}>38% more jobs</span> with Dialtone picking up missed calls.
              </h2>
              <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.85)', lineHeight: 1.5, marginTop: 28, fontWeight: 300 }}>
                Based on 180 days of booking data from 412 active trade businesses. Average revenue recovered: <strong style={{ color: '#fff', fontWeight: 500 }}>$2,840 per month</strong>.
              </p>
            </div>
          </div>
        </section>

        {/* ── Benefits ── */}
        <section style={{ padding: '120px 32px' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto' }}>
            <div style={{ textAlign: 'center', marginBottom: 64 }}>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 52, color: '#0a0a1a', letterSpacing: '-1.4px', margin: 0, lineHeight: 1.05, fontWeight: 400 }}>
                Everything a receptionist does.<br />
                <span style={{ color: 'rgba(0,0,0,0.4)' }}>None of the overhead.</span>
              </h2>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 24 }}>
              {[
                { icon: <IconPhone size={22} color="#7F7DFF" />, title: 'Answers like you would', body: "Knows your trade, your hours, your rates. Callers think they're talking to your office." },
                { icon: <IconCalendar size={22} color="#7F7DFF" />, title: 'Books into your calendar', body: 'Checks your real availability and drops the appointment right into Google Calendar.' },
                { icon: <IconMessageSquare size={22} color="#7F7DFF" />, title: 'Texts you the summary', body: 'No app to check. No dashboard to learn. Just a text with everything you need.' },
              ].map((b) => (
                <div key={b.title} style={{ padding: 32, borderRadius: 16, background: 'rgba(0,0,0,0.03)', border: '1px solid rgba(127,125,255,0.12)' }}>
                  <div style={{ width: 44, height: 44, borderRadius: 10, background: 'rgba(127,125,255,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
                    {b.icon}
                  </div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: '#0a0a1a', marginBottom: 10, letterSpacing: '-0.2px', fontWeight: 400 }}>{b.title}</div>
                  <div style={{ fontSize: 15, color: 'rgba(0,0,0,0.55)', lineHeight: 1.6, fontWeight: 300 }}>{b.body}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Quote ── */}
        <section style={{ padding: '80px 32px 120px' }}>
          <div style={{ maxWidth: 900, margin: '0 auto', textAlign: 'center' }}>
            <Image src="/mark.png" alt="" width={56} height={56} style={{ height: 56, width: 'auto', marginBottom: 32, opacity: 0.7 }} />
            <blockquote style={{ margin: 0, fontFamily: 'var(--font-display)', fontSize: 36, color: '#0a0a1a', lineHeight: 1.25, letterSpacing: '-0.8px', fontWeight: 400 }}>
              "I was losing eight, ten calls a week to voicemail. Dialtone books half of them. That's <span style={{ color: '#7F7DFF' }}>$4k a month I wasn't seeing before.</span>"
            </blockquote>
            <div style={{ marginTop: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
              <div style={{ width: 48, height: 48, borderRadius: '50%', background: 'linear-gradient(135deg,#7F7DFF,#7DACFF)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 600, fontSize: 15 }}>MR</div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ color: '#0a0a1a', fontSize: 15 }}>Marcus Reed</div>
                <div style={{ color: 'rgba(0,0,0,0.5)', fontSize: 13, fontWeight: 300 }}>Owner, Reed Plumbing · Austin, TX</div>
              </div>
            </div>
          </div>
        </section>

        {/* ── Pricing ── */}
        <section id="pricing" style={{ padding: '80px 32px 120px' }}>
          <div style={{ maxWidth: 640, margin: '0 auto', textAlign: 'center', marginBottom: 48 }}>
            <div style={{ fontSize: 12, color: '#7F7DFF', textTransform: 'uppercase', letterSpacing: 2, marginBottom: 16, fontWeight: 400 }}>Pricing</div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 52, color: '#0a0a1a', letterSpacing: '-1.4px', margin: 0, lineHeight: 1.05, fontWeight: 400 }}>
              One price. No seats. No per-call fees.
            </h2>
          </div>
          <div style={{
            maxWidth: 480, margin: '0 auto', padding: 40, borderRadius: 20,
            background: 'linear-gradient(180deg, rgba(127,125,255,0.12), rgba(127,125,255,0.03))',
            border: '1px solid rgba(127,125,255,0.25)',
            boxShadow: '0 40px 80px -30px rgba(127,125,255,0.25), inset 0 1px 0 rgba(0,0,0,0.04)',
          }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: 72, color: '#0a0a1a', letterSpacing: '-2px', lineHeight: 1, fontWeight: 400 }}>$29</span>
              <span style={{ color: 'rgba(0,0,0,0.5)', fontSize: 16 }}>/ month</span>
            </div>
            <div style={{ fontSize: 14, color: 'rgba(0,0,0,0.5)', marginBottom: 28, fontWeight: 300 }}>7-day free trial · no credit card to start</div>
            {['Unlimited calls answered', 'Unlimited SMS summaries', 'Google Calendar bookings', 'Custom business knowledge', 'Call recordings and transcripts', 'Cancel anytime'].map((f) => (
              <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 0', borderTop: '1px solid rgba(0,0,0,0.08)' }}>
                <span style={{ width: 18, height: 18, borderRadius: '50%', background: 'rgba(127,125,255,0.2)', color: '#7F7DFF', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <IconCheck size={11} color="#7F7DFF" />
                </span>
                <span style={{ color: 'rgba(0,0,0,0.75)', fontSize: 15, fontWeight: 300 }}>{f}</span>
              </div>
            ))}
            <Link href="/onboarding/account" style={{
              display: 'block', width: '100%', marginTop: 28, textAlign: 'center',
              fontSize: 16, fontWeight: 500, color: '#fff',
              background: 'linear-gradient(135deg,#533afd,#7F7DFF)',
              borderRadius: 999, padding: '16px',
              textDecoration: 'none',
            }}>
              Start 7-day free trial
            </Link>
          </div>
        </section>
      </div>

      {/* ── Dark CTA ── */}
      <section style={{ background: '#1c1e54', padding: '80px 32px' }}>
        <div style={{ maxWidth: 720, margin: '0 auto', textAlign: 'center' }}>
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 48, color: '#fff', letterSpacing: '-1px', margin: '0 0 20px', lineHeight: 1.08, fontWeight: 400 }}>
            Stop losing jobs to voicemail
          </h2>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', margin: '0 0 36px', fontWeight: 300 }}>
            Every missed call is money left on the table. Your agent picks up so you don't have to.
          </p>
          <Link href="/onboarding/account" style={{
            display: 'inline-block',
            fontSize: 16, fontWeight: 500, color: '#0a0a1a',
            background: '#fff', borderRadius: 999, padding: '16px 32px',
            textDecoration: 'none',
            boxShadow: '0 12px 40px -10px rgba(255,255,255,0.3)',
          }}>
            Start free trial →
          </Link>
          <p style={{ marginTop: 16, fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: 300 }}>7 days free. $29/mo after. Cancel anytime.</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: '1px solid rgba(127,125,255,0.15)', padding: '40px 32px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Image src="/logo-white.png" alt="Dialtone" width={120} height={35} style={{ height: 28, width: 'auto' }} />
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', fontWeight: 300 }}>© 2026 Dialtone · Privacy · Terms</div>
        </div>
      </footer>
    </div>
  );
}
