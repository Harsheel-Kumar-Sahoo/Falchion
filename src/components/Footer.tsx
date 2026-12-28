import { en } from '../i18n/en';

export default function Footer() {
  return (
    <footer className="rule mt-16 py-6 text-sm text-muted">
      <p>{en.notAffiliated}</p>
      <p>
        Made with ❤️ by{' '}
        <a href="https://harsheel.vercel.app/" target="_blank" rel="noopener noreferrer">
          Harsheel Kumar Sahoo
        </a>
      </p>
    </footer>
  );
}