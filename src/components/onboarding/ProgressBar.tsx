'use client';

import { usePathname } from 'next/navigation';
import { ONBOARDING_STEPS } from '@/lib/constants';

export function ProgressBar() {
  const pathname = usePathname();
  const currentStep = ONBOARDING_STEPS.find((s) => pathname.startsWith(s.path));
  const currentStepNumber = currentStep?.number || 1;

  return (
    <div className="bg-white border-b border-[#e5edf5]">
      <div className="max-w-[640px] mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-light text-[#64748d]">
            Step {currentStepNumber} of {ONBOARDING_STEPS.length}
          </span>
          <span className="text-xs font-light text-[#64748d]">{currentStep?.title || ''}</span>
        </div>
        <div className="flex gap-1.5">
          {ONBOARDING_STEPS.map((step) => (
            <div
              key={step.number}
              className="h-1.5 flex-1 rounded-full transition-colors duration-250"
              style={{ background: step.number <= currentStepNumber ? '#533afd' : '#e5edf5' }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
