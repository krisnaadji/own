import { useState, useRef, useEffect } from 'react';
import { ArrowUp, ArrowUpRight, Mail, Copy } from 'lucide-react';
import { GithubLink, role } from './Controls';
import { email } from './mailto';

export function EmailAddress() {
  const [message, setMessage] = useState('Copy');
  const address = useRef<HTMLSpanElement>(null);
  const timer = useRef<number>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  async function copy() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage('Copied');
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(address.current!);
      selection?.removeAllRanges();
      selection?.addRange(range);
      setMessage('Select to copy');
      try {
        if (document.execCommand('copy')) {
          selection?.removeAllRanges();
          setMessage('Copied');
        }
      } catch {
        /* Keep the address selected for manual copying. */
      }
    }
    clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage('Copy'), 1800);
  }
  return (
    <>
      <a href={'mailto:' + email}>
        <Mail size={18} aria-hidden />
        <span ref={address}>{email}</span>
      </a>
      <button type="button" onClick={copy} aria-live="polite">
        <Copy size={16} aria-hidden />
        {message}
      </button>
    </>
  );
}

function Contact() {
  return (
    <>
      <h3>Contact</h3>
      <div className="contact">
        <div>
          <EmailAddress />
        </div>
        <div>
          <GithubLink />
          <small>@krisnaadji</small>
        </div>
      </div>
    </>
  );
}

export function About({ open }: { open: (id: string) => void }) {
  return (
    <div id="curtain">
      <section id="about" tabIndex={-1} aria-labelledby="about-name">
        <div className="topline">
          <strong>About</strong>
          <a href="#projects">
            Back to projects <ArrowUp size={17} aria-hidden />
          </a>
        </div>
        <div className="bio">
          <button
            className="diagram"
            aria-label="See how the rover appears in Own"
            onClick={() => open('own')}
          >
            <span className="sunset" />
            <img src="/rover.webp" alt="White four-wheeled rover with orange wheel hubs" />
            <span className="legend">
              KAS rover <ArrowUpRight size={16} aria-hidden />
            </span>
          </button>
          <div className="identity">
            <div className="kind">
              <i />
              {role}
            </div>
            <h2 id="about-name">
              Krisna Adji
              <br />
              Syahputra
            </h2>
            <p>
              I build software for everyday tasks and explore robotics through interactive simulations like{' '}
              <button onClick={() => open('loop')}>Loop Lab</button>.
            </p>
            <Contact />
          </div>
        </div>
      </section>
    </div>
  );
}
