import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { EmailAddress } from './About';
import { WorkbenchDialog } from './Gallery';
import { draftLink } from './mailto';
import './message.css';

export function Message({ open, close }: { open: boolean; close: () => void }) {
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  if (!open) return null;

  return (
    <WorkbenchDialog className="composer" title="Message Krisna" label="Message Krisna" close={close}>
      <form onSubmit={(event) => {
        event.preventDefault();
        const link = draftLink(subject, body);
        if (link) window.location.href = link;
      }}>
        <div className="recipient">
          To <EmailAddress />
        </div>
        <label className="subject">
          Subject
          <input
            maxLength={100}
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            placeholder="Hello from the Workbench"
          />
        </label>
        <label className="letter">
          Message
          <textarea
            required
            maxLength={800}
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Hi Krisna,"
          />
          <span>{body.length} / 800</span>
        </label>
        <footer>
          <p>Review and send in your email app.</p>
          <button disabled={!body.trim()}>
            Open email app <ArrowUpRight size={18} aria-hidden />
          </button>
        </footer>
      </form>
    </WorkbenchDialog>
  );
}
