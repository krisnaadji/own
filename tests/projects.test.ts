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
    'own',
    'price-drop-hunter',
    'vehicle-tax-service-log',
  ];
  assert.deepEqual(projects.map((p) => p.repo).sort(), expected.sort());
  assert.equal(new Set(projects.map((p) => p.id)).size, expected.length);
});
test('lead with Sehati and Loop Lab, then end with the two games', () => {
  const ids = projects.map((p) => p.id);
  assert.deepEqual(ids.slice(0, 2), ['sehati', 'loop']);
  assert.deepEqual(ids.slice(-2), ['garage', 'daily']);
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
  assert.equal(filterProjects('   ', 'All projects').length, projects.length);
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
    ['sehati', 'hunter', 'gold', 'bot', 'garage'],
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
  assert.equal(projects.find((p) => p.id === 'dashboard')?.liveRequiresSignIn, true);
});
test('the portfolio links to its own source and stock research uses the React workspace', () => {
  const [portfolio] = filterProjects('portfolio', 'Play & explore', 'Lenis');
  assert.match(portfolio.screens[0].caption, /workbench/i);
  assert.match(portfolio.screens[1].caption, /about/i);
  assert.equal(portfolio.phone, true);
  assert.equal(repoUrl(portfolio), 'https://github.com/krisnaadji/own');
  assert.equal(portfolio.private, false);
  const [stocks] = filterProjects('stock', 'Finance', 'React');
  assert.equal(stocks.repo, 'StockRecommendation');
  assert.deepEqual(stocks.screens.map((screen) => screen.id), ['stocks', 'stocks-source']);
  assert.equal(stocks.phone, true);
});
test('source links stay on the owner account and known demo links use HTTPS', () => {
  for (const project of projects) {
    assert.equal(new URL(repoUrl(project)).hostname, 'github.com');
    assert.ok(repoUrl(project).startsWith('https://github.com/krisnaadji/'));
    if (project.live) assert.equal(new URL(project.live).protocol, 'https:');
  }
});

test('Sehati opens on the family dashboard, followed by growth and the public page', () => {
  assert.deepEqual(
    projects[0].screens.map((s) => s.id),
    ['sehati', 'sehati-growth', 'sehati-landing'],
  );
  assert.match(projects[0].screens[0].caption, /dashboard/i);
});

test('every gallery has distinct, described captures for each supported device', () => {
  const files = new Set<string>();
  for (const p of projects) {
    assert.ok(p.screens.length >= 2, p.id);
    assert.equal(new Set(p.screens.map((s) => s.caption)).size, p.screens.length);
    assert.equal(screenshot(p), `/screens/${p.id}.webp`);
    for (const [index, screen] of p.screens.entries()) {
      assert.ok(screen.alt.length > 15 && screen.caption.trim(), screen.id);
      assert.equal(
        screenshot(p, true, index),
        p.phone ? `/screens/${screen.id}-phone.webp` : screenshot(p, false, index),
      );
      for (const path of new Set([screenshot(p, false, index), screenshot(p, true, index)])) {
        assert.ok(!files.has(path), path);
        files.add(path);
        const file = readFileSync(new URL(`../public${path}`, import.meta.url));
        assert.equal(file.toString('ascii', 0, 4), 'RIFF', path);
        assert.equal(file.toString('ascii', 8, 12), 'WEBP', path);
      }
    }
  }
  assert.match(projects.find((p) => p.id === 'bot')!.screens[0].caption, /sample/);
});
