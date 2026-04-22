// Carrier-specific conditional call forwarding codes
// These forward calls when the phone is unanswered (not immediate forwarding)
export const CARRIER_FORWARDING_CODES: Record<string, { code: string; instructions: string }> = {
  'att': {
    code: '*61*',
    instructions: 'Tap the button below to activate call forwarding. You\'ll hear a confirmation tone.',
  },
  't-mobile': {
    code: '*61*',
    instructions: 'Tap the button below to activate call forwarding. You\'ll hear a confirmation tone.',
  },
  'verizon': {
    code: '*71',
    instructions: 'Tap the button below to activate call forwarding. You\'ll hear a confirmation tone.',
  },
  'sprint': {
    code: '*73',
    instructions: 'Tap the button below to activate call forwarding. You\'ll hear a confirmation tone.',
  },
  'google fi': {
    code: '',
    instructions: 'Google Fi requires you to set up call forwarding in the Google Fi app. Go to Settings > Calls > Call forwarding and enter your agent number.',
  },
};

// Deactivation codes (for reference / support)
export const CARRIER_DEACTIVATION_CODES: Record<string, string> = {
  'att': '#61#',
  't-mobile': '#61#',
  'verizon': '*73',
  'sprint': '*720',
};

export const SUPPORTED_CARRIERS = Object.keys(CARRIER_FORWARDING_CODES);

export const ONBOARDING_STEPS = [
  { number: 1, title: 'Account', path: '/onboarding/account' },
  { number: 2, title: 'Business', path: '/onboarding/business' },
  { number: 3, title: 'Payment', path: '/onboarding/payment' },
  { number: 4, title: 'Calendar', path: '/onboarding/calendar' },
  { number: 5, title: 'Setup', path: '/onboarding/provisioning' },
  { number: 6, title: 'Forwarding', path: '/onboarding/forwarding' },
  { number: 7, title: 'Test', path: '/onboarding/test' },
] as const;

export const STRIPE_PLANS = {
  monthly: {
    name: 'Monthly',
    price: 29,
    interval: 'month' as const,
  },
  annual: {
    name: 'Annual',
    price: 249,
    interval: 'year' as const,
  },
};

export const TRIAL_DAYS = 7;
