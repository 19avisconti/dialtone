import { ProgressBar } from '@/components/onboarding/ProgressBar';

export const dynamic = 'force-dynamic';

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50">
      <ProgressBar />
      <div className="max-w-2xl mx-auto px-4 py-8">{children}</div>
    </div>
  );
}
