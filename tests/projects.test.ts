import { readFileSync } from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { projects, categories, technologies, filterProjects, repoUrl, screenshot } from '../src/projects.ts';

test('catalog includes the 12 selected repositories exactly once', () => {
  const expected = [
    'StockRecommendation',
    'bengkel-warisan',
    'control-loop-playground',
    'coretax-helper',
    'daily-games',
    'family-monitoring',
    'finance-bot',
    'finance-dashboard',
    'gold-tracker',
    'momo-demo',
    'price-drop-hunter',
    'vehicle-tax-service-log',
  ];
  assert.deepEqual(projects.map((p) => p.repo).sort(), expected.sort());
  assert.equal(new Set(projects.map((p) => p.id)).size, 12);
});
test('search matches repository names, technology, multiple words, and ignores case/whitespace', () => {
  assert.equal(filterProjects('  CORETAX  ', 'All projects')[0].id, 'rapi');
  assert.deepEqual(
    filterProjects('Python FastAPI', 'All projects').map((p) => p.id),
    ['stocks'],
  );
  assert.deepEqual(
    filterProjects('Word Weave', 'All projects').map((p) => p.id),
    ['daily'],
  );
  assert.deepEqual(
    filterProjects('immunizations', 'Everyday tools').map((p) => p.id),
    ['sehati'],
  );
  assert.equal(filterProjects('   ', 'All projects').length, 12);
  assert.equal(filterProjects('not-a-real-project', 'All projects').length, 0);
});
test('search finds each project by its displayed label', () => {
  for (const project of projects) {
    assert.ok(filterProjects(project.kind, 'All projects').includes(project), project.kind);
  }
});
test('categories and search intersect rather than returning unrelated projects', () => {
  assert.equal(filterProjects('gold', 'Play & explore').length, 0);
  assert.deepEqual(
    filterProjects('gold', 'Finance').map((p) => p.id),
    ['gold'],
  );
  assert.equal(
    categories.slice(1).reduce((count, c) => count + filterProjects('', c).length, 0),
    projects.length,
  );
});
test('technology options list every catalog stack entry once', () => {
  const stackEntries = new Set(projects.flatMap((p) => p.stack));
  assert.equal(technologies.length, stackEntries.size);
  assert.deepEqual(new Set(technologies), stackEntries);
});
test('technology matches exact stack entries and intersects with category and search', () => {
  assert.deepEqual(
    filterProjects('', 'All projects', 'Cloudflare Workers').map((p) => p.id),
    ['garage', 'hunter', 'gold', 'sehati', 'bot'],
  );
  assert.deepEqual(filterProjects('', 'All projects', 'Cloudflare'), []);
  assert.deepEqual(
    filterProjects('', 'All projects', 'Express').map((p) => p.id),
    [],
  );
  assert.deepEqual(
    filterProjects('WhatsApp', 'Finance', 'Cloudflare Workers').map((p) => p.id),
    ['bot'],
  );
  assert.deepEqual(filterProjects('WhatsApp', 'Everyday tools', 'Cloudflare Workers'), []);
  assert.deepEqual(filterProjects('WhatsApp', 'Finance', 'JavaScript'), []);
  assert.deepEqual(
    filterProjects('WhatsApp', 'Finance', '').map((p) => p.id),
    ['dashboard', 'bot'],
  );
});
test('audited deployments and implementation status remain accurate', () => {
  const expected: Record<string, string> = {
    loop: 'https://loop-lab-8tc.pages.dev/',
    garasi: 'https://vehicle-tax-service-log.pages.dev/',
    hunter: 'https://price-drop-hunter.pages.dev/',
    sehati: 'https://sehati.adji-kontak.workers.dev/',
    daily: 'https://daily-games.adji-kontak.workers.dev/',
  };
  for (const [id, url] of Object.entries(expected))
    assert.equal(projects.find((p) => p.id === id)?.live, url);
  assert.deepEqual(projects.find((p) => p.id === 'sehati')?.stack, [
    'React',
    'TypeScript',
    'Rust',
    'Cloudflare Workers',
    'D1',
  ]);
  assert.deepEqual(projects.find((p) => p.id === 'momo')?.stack, []);
  assert.equal(projects.find((p) => p.id === 'dashboard')?.liveRequiresSignIn, true);
});
test('source links stay on the owner account and known demo links use HTTPS', () => {
  for (const project of projects) {
    assert.equal(new URL(repoUrl(project)).hostname, 'github.com');
    assert.ok(repoUrl(project).startsWith('https://github.com/krisnaadji/'));
    if (project.live) assert.equal(new URL(project.live).protocol, 'https:');
  }
  assert.equal(projects.find((p) => p.id === 'momo')?.live, undefined);
  assert.match(projects.find((p) => p.id === 'momo')!.detail, /README only/);
});

test('desktop and optional phone previews resolve to local WebP files with descriptions', () => {
  for (const p of projects) {
    assert.ok(p.alt.length > 15, p.id);
    assert.ok(p.caption.trim(), p.id);
    assert.equal(screenshot(p), `/screens/${p.id}.webp`);
    assert.equal(screenshot(p, true), p.phone ? `/screens/${p.id}-phone.webp` : screenshot(p));
    for (const path of new Set([screenshot(p), screenshot(p, true)])) {
      const file = readFileSync(new URL(`../public${path}`, import.meta.url));
      assert.equal(file.toString('ascii', 0, 4), 'RIFF', p.id);
      assert.equal(file.toString('ascii', 8, 12), 'WEBP', p.id);
    }
  }
  assert.match(projects.find((p) => p.id === 'momo')!.caption, /README/);
  assert.match(projects.find((p) => p.id === 'bot')!.caption, /sample/);
});
