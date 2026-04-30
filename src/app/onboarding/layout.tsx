import { ProgressBar } from '@/components/onboarding/ProgressBar';

export const dynamic = 'force-dynamic';

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen" style={{ background: '#f6f9fc' }}>
      <ProgressBar />
      <div className="max-w-[640px] mx-auto px-6 py-8">{children}</div>
    </div>
  );
}
