import Link from 'next/link';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-5xl mx-auto px-4 py-4 flex justify-between items-center">
          <span className="text-xl font-bold text-gray-900">Dialtone</span>
          <Link
            href="/login"
            className="text-sm text-gray-600 hover:text-gray-900"
          >
            Sign in
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-3xl mx-auto px-4 pt-20 pb-16 text-center">
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight">
          Never miss a client again
        </h1>
        <p className="mt-4 text-xl text-gray-500 max-w-2xl mx-auto">
          AI answers your missed calls, books appointments into your calendar, and texts you a summary. Set up in 5 minutes.
        </p>
        <div className="mt-8">
          <Link
            href="/onboarding/account"
            className="inline-flex items-center justify-center px-8 py-3 text-base font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Start Free Trial
          </Link>
          <p className="mt-3 text-sm text-gray-400">7 days free. $29/mo after. Cancel anytime.</p>
        </div>
      </section>

      {/* Audio demo */}
      <section className="max-w-2xl mx-auto px-4 pb-16">
        <div className="rounded-2xl bg-gray-50 border border-gray-200 p-6">
          <p className="text-sm font-medium text-gray-500 mb-3 text-center">
            Hear a real call handled by Dialtone
          </p>
          <div className="flex items-center justify-center">
            <audio controls className="w-full max-w-md" preload="none">
              <source src="/demo-call.mp3" type="audio/mpeg" />
              Your browser does not support the audio element.
            </audio>
          </div>
        </div>
      </section>

      {/* SMS Preview */}
      <section className="max-w-2xl mx-auto px-4 pb-16">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-gray-900">You get a text like this</h2>
          <p className="text-gray-500 mt-1">Within seconds of the call ending</p>
        </div>
        <div className="flex justify-center">
          <div className="w-80 rounded-3xl bg-gray-100 p-4">
            <div className="rounded-2xl bg-white p-4 shadow-sm space-y-2">
              <p className="text-sm font-medium text-gray-900">
                New call &mdash; Sarah Johnson, (512) 555-0142
              </p>
              <p className="text-sm text-gray-600">
                &ldquo;Needs kitchen faucet replaced. Has the part already. Available any afternoon this week.&rdquo;
              </p>
              <p className="text-sm text-blue-600 font-medium">
                Appointment booked for Thursday at 2:00 PM
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-3xl mx-auto px-4 pb-20">
        <div className="grid sm:grid-cols-3 gap-8">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900">Answers like you would</h3>
            <p className="text-sm text-gray-500 mt-1">
              Knows your trade, your hours, your rates. Callers think they&apos;re talking to your office.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900">Books into your calendar</h3>
            <p className="text-sm text-gray-500 mt-1">
              Checks your real availability and drops the appointment right into Google Calendar.
            </p>
          </div>
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-100 mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
            </div>
            <h3 className="font-semibold text-gray-900">Texts you the summary</h3>
            <p className="text-sm text-gray-500 mt-1">
              No app to check. No dashboard to learn. Just a text with everything you need.
            </p>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-gray-50 border-t border-gray-200 py-16">
        <div className="max-w-xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-bold text-gray-900">Stop losing jobs to voicemail</h2>
          <p className="text-gray-500 mt-2">
            Every missed call is money left on the table. Your AI receptionist picks up so you don&apos;t have to.
          </p>
          <div className="mt-6">
            <Link
              href="/onboarding/account"
              className="inline-flex items-center justify-center px-8 py-3 text-base font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition-colors"
            >
              Start Free Trial
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8">
        <div className="max-w-5xl mx-auto px-4 text-center text-sm text-gray-400">
          &copy; {new Date().getFullYear()} Dialtone. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
