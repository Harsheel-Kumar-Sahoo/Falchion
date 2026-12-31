/** Shown on the About page. Replace the placeholder text, and set `photo` to an image path
 *  (for example '/team/harsheel.jpg', with the file in public/team/) to replace the dummy picture. */
export interface Member {
  name: string;
  role: 'Founder' | 'Co-founder';
  bio: string;
  colour: string;
  photo?: string;
  link?: string;
}

export const team: Member[] = [
  { name: 'Harsheel Kumar Sahoo', role: 'Founder', colour: 'bg-lime', link: 'https://harsheel.vercel.app/',
    bio: 'Started Falchion to help students choose a path based on what they actually enjoy.' },
  { name: 'Dhruv Papaiya', role: 'Co-founder', colour: 'bg-sky',
    bio: 'Works on making Falchion simple and useful for every student who opens it.' },
  { name: 'Tanishka Jethani', role: 'Co-founder', colour: 'bg-lilac',
    bio: 'Cares about clear, honest guidance that students and parents can understand.' },
  { name: 'Narendra Kumar', role: 'Co-founder', colour: 'bg-coral',
    bio: 'Focused on helping Falchion grow to more streams and more students.' },
];