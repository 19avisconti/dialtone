'use client';

import { usePathname } from 'next/navigation';
import { ONBOARDING_STEPS } from '@/lib/constants';

export function ProgressBar() {
  const pathname = usePathname();
  const currentStep = ONBOARDING_STEPS.find((s) => pathname.startsWith(s.path));
  const currentStepNumber = currentStep?.number || 1;

  return (
    <div className="bg-white border-b border-gray-200">
      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-sm font-medium text-gray-500">
            Step {currentStepNumber} of {ONBOARDING_STEPS.length}
          </h2>
          <span className="text-sm text-gray-500">{currentStep?.title || ''}</span>
        </div>
        <div className="flex gap-1.5">
          {ONBOARDING_STEPS.map((step) => (
            <div
              key={step.number}
              className={`h-1.5 flex-1 rounded-full transition-colors ${
                step.number <= currentStepNumber ? 'bg-blue-600' : 'bg-gray-200'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
