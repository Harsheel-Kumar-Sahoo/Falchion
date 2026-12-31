import { useEffect, useState } from 'react';

const KEY = 'falchion.splashSeen';

function alreadySeen() {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

/** Shown once per browser session. Any click or key press skips it. */
export default function Splash() {
  const [show, setShow] = useState(() => !alreadySeen());

  useEffect(() => {
    if (!show) return;
    const done = () => {
      try {
        sessionStorage.setItem(KEY, '1');
      } catch {
        // storage blocked: it may show again on reload
      }
      setShow(false);
    };
    const timer = window.setTimeout(done, 1600);
    window.addEventListener('keydown', done);
    window.addEventListener('pointerdown', done);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', done);
      window.removeEventListener('pointerdown', done);
    };
  }, [show]);

  if (!show) return null;
  return (
    <div className="splash fixed inset-0 z-50 flex flex-col justify-center bg-paper px-8 sm:px-20">
      <p className="font-serif text-5xl font-semibold">Falchion</p>
      <span className="splash-rule my-4 block h-px w-40 bg-gold" aria-hidden />
      <p className="font-serif text-lg italic text-muted">Your next chapter starts here</p>
      <p className="absolute bottom-8 text-sm text-muted">Press any key or tap to skip</p>
    </div>
  );
}