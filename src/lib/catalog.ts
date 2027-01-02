import dimensionData from '../data/dimensions.json';
import programmeData from '../data/programmes.json';
import questionData from '../data/questions.json';
import type { Dimension, Programme } from '../data/schemas';
import type { Question } from './scoring';

export const programmes = programmeData as Programme[];
export const dimensions = dimensionData as Dimension[];
export const questions = questionData as unknown as Question[];
export const dimensionIds = dimensions.map((d) => d.dimensionId);
export const dimensionLabel = (id: string) => dimensions.find((d) => d.dimensionId === id)?.label ?? id;
export const branchIds = [...new Set(programmes.map((p) => p.branchId))].sort();

// Fallback names until branches.json supplies real ones
const SPECIAL: Record<string, string> = {
  'math-computing': 'Mathematics and Computing', 'cs-business': 'Computer Science and Business',
  'chemical-science-tech': 'Chemical Science and Technology', 'textile-fashion-printing': 'Textile, Fashion and Printing',
  'metallurgy-materials': 'Metallurgy and Materials', 'agricultural-food-dairy': 'Agricultural, Food and Dairy',
  'production-industrial': 'Production and Industrial', 'energy-sustainability': 'Energy and Sustainability',
  'ocean-maritime': 'Ocean and Maritime', 'robotics-automation': 'Robotics and Automation',
  cse: 'Computer Science (CSE)', ece: 'Electronics and Communication (ECE)', ee: 'Electrical (EE)',
  eee: 'Electrical and Electronics (EEE)', ai: 'Artificial Intelligence', 'ai-ml': 'AI and Machine Learning',
  'ai-ds': 'AI and Data Science', 'iot-cps': 'IoT and Cyber-Physical Systems', 'hci-gaming': 'Human-Computer Interaction and Gaming',
  'arch-non-engg': 'Architecture', 'planning-non-engg': 'Planning', 'pure-sciences-non-engg': 'Pure Sciences',
  'earth-sciences-non-engg': 'Earth Sciences', 'economics-non-engg': 'Economics',
  'dual-engg-mba': 'Engineering and MBA (Dual)', 'it-business-info': 'IT and Business Informatics',
  'vlsi-microelectronics': 'VLSI and Microelectronics', 'computational-engg': 'Computational Engineering',
  'environmental-engg': 'Environmental Engineering', 'general-engg-science': 'General Engineering Science',
  'biotech-bioengg': 'Biotechnology and Bioengineering',
};
export const fallbackName = (id: string) =>
  SPECIAL[id] ?? id.split('-').map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');

/** Known problems from review.csv that affect how a name reads. Nothing is "fixed". */
export const NAME_FLAGS: Record<string, string> = {
  'ece-b-tech-m-tech-dual-5y-090': 'Name is cut off in the source list',
  'design-b-tech-4y-091': 'Name is incomplete in the source list',
  'ai-ml-b-tech-4y-160': 'Spelling kept as in the source',
  'hci-gaming-b-tech-4y-162': 'Spelling kept as in the source',
  'ai-ds-b-tech-4y-186': 'Spelling kept as in the source',
};
