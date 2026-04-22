export * from './database';
export * from './retell';

export interface OnboardingState {
  step: number;
  userId?: string;
  businessId?: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
}

export const TRADE_TYPES = [
  'Plumber',
  'Electrician',
  'HVAC Technician',
  'Roofer',
  'General Contractor',
  'Painter',
  'Landscaper',
  'Handyman',
  'Carpenter',
  'Mason',
  'Flooring Installer',
  'Pest Control',
  'Locksmith',
  'Appliance Repair',
  'Other',
] as const;

export type TradeType = (typeof TRADE_TYPES)[number];

export const DAYS_OF_WEEK = [
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
  'sunday',
] as const;
