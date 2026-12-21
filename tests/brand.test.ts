import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Logo } from '../src/Controls.tsx';

const asset = (path: string) => readFileSync(new URL('../public/' + path, import.meta.url));

test('the Fold favicon spaces out the same three faces used on the Workbench', () => {
  const logo = renderToStaticMarkup(createElement(Logo));
  const icon = asset('kas.svg').toString();
  const faces = (svg: string) => Array.from(svg.matchAll(/<path d="([^"]+)"/g), match => match[1]);
  assert.match(logo, /viewBox="0 0 102 108"/);
  assert.equal(faces(logo).length, 3);
  assert.deepEqual(faces(icon), faces(logo));
  assert.match(icon, /viewBox="-3 -5 108 117"/);
  assert.match(icon, /prefers-color-scheme: dark/);
});

test('Apple and manifest icons point to PNGs at their declared sizes', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const { icons } = JSON.parse(asset('site.webmanifest').toString());
  assert.equal(html.match(/rel="apple-touch-icon" href="([^"]+)"/)?.[1], icons[0].src);
  assert.deepEqual(icons.map(({ sizes }: { sizes: string }) => sizes), ['192x192', '512x512']);
  for (const { src, sizes } of icons) {
    const png = asset(src.slice(1));
    assert.equal(png.toString('ascii', 1, 4), 'PNG');
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, sizes);
  }
});
