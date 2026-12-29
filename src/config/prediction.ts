/** A rank is in a band if rank <= factor x median closing rank. */
export const BANDS = [
  { id: 'Safe', factor: 0.85 },
  { id: 'Moderate', factor: 1.05 },
  { id: 'Ambitious', factor: 1.25 },
] as const;

/** Number of JoSAA rounds in a year, used to warn when later rounds are missing. */
export const FINAL_ROUND: Record<number, number> = { 2026: 6 };

export type BandId = (typeof BANDS)[number]['id'];

/** Quota codes limited to residents of one place. HS and OS use institute_states.json. */
export const STATE_QUOTAS: Record<string, string> = { GO: 'Goa', JK: 'Jammu and Kashmir', LA: 'Ladakh' };

export const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh',
  'Chhattisgarh', 'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jammu and Kashmir', 'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Puducherry',
  'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal',
];