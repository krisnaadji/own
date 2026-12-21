export const email = 'adji.kontak@gmail.com';

export function draftLink(subject: string, message: string) {
  if (!message.trim()) return '';
  const title = subject.trim().replace(/[\r\n]+/g, ' ') || 'Hello from the Workbench';
  const body = message.trim().replace(/\r?\n/g, '\r\n');
  return `mailto:${email}?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}
