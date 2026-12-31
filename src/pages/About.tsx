import { ExternalLink, UserRound } from 'lucide-react';
import { team, type Member } from '../data/team';

function Card({ name, role, bio, colour, photo, link }: Member) {
  return (
    <li className="card flex flex-col items-center text-center">
      {photo ? (
        <img src={photo} alt={name} className="size-28 rounded-full border-2 border-navy object-cover" />
      ) : (
        <span role="img" aria-label={`Placeholder photo of ${name}`} className={`grid size-28 place-items-end justify-center overflow-hidden rounded-full border-2 border-navy text-ink ${colour}`}>
          <UserRound size={88} strokeWidth={1.25} aria-hidden />
        </span>
      )}
      <h3 className="mt-3">{name}</h3>
      <p className="eyebrow">{role}</p>
      <p className="mt-2">{bio}</p>
      {link && (
        <a href={link} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex min-h-11 items-center gap-1 font-semibold">
          Portfolio <ExternalLink size={14} aria-hidden />
        </a>
      )}
    </li>
  );
}

export default function About() {
  return (
    <section className="space-y-6">
      <h1>About Falchion</h1>
      <p className="max-w-xl text-lg">
        Falchion helps students explore branches, understand their interests and build a college preference list, starting with engineering.
      </p>
      <h2>Our team</h2>
      <ul className="grid gap-4 sm:grid-cols-2">
        {team.map((m) => (
          <Card key={m.name} {...m} />
        ))}
      </ul>
    </section>
  );
}