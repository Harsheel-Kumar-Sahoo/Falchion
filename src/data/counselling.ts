/**
 * Engineering counsellings. Links are official sites, checked on 1 January 2027.
 * Do not add dates or fees here without an official source.
 */
export interface CounsellingBody {
  id: string;
  name: string;
  where: string;
  through: string;
  about: string;
  url: string;
}

export const COUNSELLINGS: CounsellingBody[] = [
  { id: 'josaa', name: 'JoSAA', where: 'All India', through: 'JEE Main and JEE Advanced', about: 'Seats at IITs, NITs, IIITs and other government-funded institutes.', url: 'https://josaa.nic.in/' },
  { id: 'csab', name: 'CSAB', where: 'All India', through: 'JEE Main', about: 'Special rounds after JoSAA for seats left at NITs, IIITs and other institutes (not IITs).', url: 'https://csab.nic.in/' },
  { id: 'gujcet', name: 'ACPC (GUJCET)', where: 'Gujarat', through: 'GUJCET and Class 12', about: 'Gujarat engineering and pharmacy admissions.', url: 'https://gujacpc.admissions.nic.in/' },
  { id: 'mhtcet', name: 'MHT CET CAP', where: 'Maharashtra', through: 'MHT CET', about: 'Maharashtra State CET Cell admission rounds.', url: 'https://cetcell.mahacet.org/' },
  { id: 'kcet', name: 'KCET (KEA)', where: 'Karnataka', through: 'KCET', about: 'Karnataka Examinations Authority seat allotment.', url: 'https://cetonline.karnataka.gov.in/kea/indexnew' },
  { id: 'comedk', name: 'COMEDK', where: 'Karnataka (private colleges)', through: 'COMEDK UGET', about: 'Seats at member private colleges in Karnataka.', url: 'https://www.comedk.org/' },
  { id: 'tnea', name: 'TNEA', where: 'Tamil Nadu', through: 'Class 12 marks', about: 'Tamil Nadu engineering admissions.', url: 'https://www.tneaonline.org/' },
  { id: 'wbjee', name: 'WBJEE', where: 'West Bengal', through: 'WBJEE', about: 'West Bengal Joint Entrance Examinations Board.', url: 'https://wbjeeb.nic.in/wbjee/' },
  { id: 'uptac', name: 'UPTAC', where: 'Uttar Pradesh', through: 'JEE Main for B.Tech', about: 'Uttar Pradesh technical admission counselling.', url: 'https://uptac.admissions.nic.in/' },
  { id: 'jac-delhi', name: 'JAC Delhi', where: 'Delhi', through: 'JEE Main', about: 'Joint admission for Delhi government institutes.', url: 'https://jacdelhi.admissions.nic.in/' },
  { id: 'tg-eapcet', name: 'TG EAPCET', where: 'Telangana', through: 'TG EAPCET', about: 'Telangana admission counselling.', url: 'https://tgeapcet.nic.in/default.aspx' },
  { id: 'ap-eapcet', name: 'AP EAPCET', where: 'Andhra Pradesh', through: 'AP EAPCET', about: 'Andhra Pradesh admission counselling.', url: 'https://eapcet-sche.aptonline.in/EAPCET/' },
  { id: 'keam', name: 'KEAM', where: 'Kerala', through: 'KEAM', about: 'Commissioner for Entrance Examinations, Kerala.', url: 'https://cee.kerala.gov.in/cee/' },
  { id: 'ojee', name: 'OJEE', where: 'Odisha', through: 'JEE Main or OJEE, by course', about: 'Odisha Joint Entrance Examination counselling.', url: 'https://ojee.nic.in/' },
];

/** JoSAA 2027 dates. Keep empty until JoSAA publishes them. */
export const JOSAA_2027: [date: string, event: string][] = [];

/** From the official JoSAA 2026 schedule PDF. Shown only as last year's pattern. */
export const JOSAA_2026: [date: string, event: string][] = [
  ['2 June', 'Registration and choice filling opened'],
  ['8 June', 'Mock seat allocation 1'],
  ['10 June', 'Mock seat allocation 2'],
  ['11 June', 'Choice filling closed'],
  ['13 June', 'Round 1 seat allocation'],
  ['30 June', 'Round 2 seat allocation'],
  ['6 July', 'Round 3 seat allocation'],
  ['10 July', 'Round 4 seat allocation'],
  ['16 July', 'Round 5 seat allocation (final JoSAA round)'],
];

export const JOSAA_LINKS: [label: string, url: string][] = [
  ['JoSAA website', 'https://josaa.nic.in/'],
  ['Official schedule page', 'https://josaa.nic.in/schedule/'],
  ['2026 schedule (PDF)', 'https://cdnbbsr.s3waas.gov.in/s313111c20aee51aeb480ecbd988cd8cc9/uploads/2026/06/202606011735423571.pdf'],
  ['Business rules 2026', 'https://josaa.nic.in/document/business-rule-3/'],
  ['Opening and closing ranks', 'https://josaa.nic.in/or-cr/'],
  ['Seat matrix', 'https://josaa.nic.in/seat-matrix/'],
  ['Participating institutes', 'https://josaa.nic.in/participating-institutes/'],
];
