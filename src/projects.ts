export type Category = 'Finance' | 'Everyday tools' | 'Play & explore' | 'Experiments';
export type Project = {
  id: string;
  title: string;
  repo: string;
  category: Category;
  description: string;
  detail: string;
  stack: string[];
  private: boolean;
  theme: string;
  kind: string;
  alt: string;
  caption: string;
  phone?: boolean;
  live?: string;
  liveRequiresSignIn?: boolean;
  status?: string;
};

// Public portfolio: only include screen captures from fresh sessions or demo fixtures.
export const projects: Project[] = [
  {
    id: 'garage',
    title: 'Bengkel Warisan',
    repo: 'bengkel-warisan',
    category: 'Play & explore',
    description: 'Inherit a workshop, repair vehicles and build a crew to keep it running.',
    detail:
      'A garage-management simulation built in Godot. Run the workshop day by day, repair vehicles, manage staff and parts, and grow the business. Playable in the browser.',
    stack: ['GDScript', 'Godot', 'Cloudflare Workers', 'D1'],
    private: true,
    theme: '#214fe5',
    kind: 'Garage simulator',
    alt: 'Bengkel Warisan’s 3D workshop with three cars in the repair bays and an active job sheet.',
    caption: 'In-game view',
    live: 'https://garage-sim.adji-kontak.workers.dev',
  },
  {
    id: 'loop',
    title: 'Loop Lab',
    repo: 'control-loop-playground',
    category: 'Play & explore',
    description: 'Tune a PID controller and see how a simulated drone responds to a push.',
    detail:
      'A browser playground for control systems. Tune PID gains and watch a hovering drone, line-following robot, and inverted pendulum respond in real time. Scored levels turn experimentation into a challenge.',
    stack: ['TypeScript', 'React', 'Vite'],
    private: true,
    theme: '#006554',
    kind: 'Control systems',
    alt: 'Loop Lab running a drone simulation with tuning controls and a response plot.',
    caption: 'Hovering drone simulation',
    phone: true,
    live: 'https://loop-lab-8tc.pages.dev/',
  },
  {
    id: 'daily',
    title: 'Daily Games',
    repo: 'daily-games',
    category: 'Play & explore',
    description: 'Swap letters in Word Weave or connect colored paths in Conduit.',
    detail:
      'Daily Games pairs Word Weave, a letter-swapping puzzle, with Conduit, a grid of colored paths. Revisit past boards in the archive and track progress between puzzles.',
    stack: ['C# / .NET', 'React', 'TypeScript'],
    private: true,
    theme: '#6b39c6',
    kind: 'Puzzle games',
    alt: 'The Word Weave tile puzzle with its swap counter, hints and timer.',
    caption: 'Word Weave with a sample puzzle',
    phone: true,
    live: 'https://daily-games.adji-kontak.workers.dev/',
  },
  {
    id: 'garasi',
    title: 'Garasi',
    repo: 'vehicle-tax-service-log',
    category: 'Everyday tools',
    description: 'See when your car needs a service, a tax payment or a new plate.',
    detail:
      'A phone-friendly vehicle companion for Indonesian cars and motorbikes. Keep track of STNK tax, plate renewals, insurance, and service history, with calendar exports and browser-local storage.',
    stack: ['TypeScript', 'React', 'PWA'],
    private: true,
    theme: '#2d5a9a',
    kind: 'Vehicle log',
    alt: 'Garasi showing a blue Honda Brio, its odometer and the next service interval.',
    caption: 'Vehicle overview with sample data',
    phone: true,
    live: 'https://vehicle-tax-service-log.pages.dev/',
  },
  {
    id: 'hunter',
    title: 'Price Drop Hunter',
    repo: 'price-drop-hunter',
    category: 'Everyday tools',
    description: 'Compare prices over time and get an alert when an item hits your target.',
    detail:
      'A mobile-friendly watchlist for Tokopedia and Shopee. Follow real price history, set targets, and optionally connect background checks and Telegram alerts. Available in Bahasa Indonesia and English.',
    stack: ['TypeScript', 'React', 'Cloudflare Pages', 'Cloudflare Workers', 'PWA'],
    private: true,
    theme: '#ac3f16',
    kind: 'Shopping assistant',
    alt: 'Price Drop Hunter showing the price history of a pair of wireless headphones.',
    caption: 'Example watchlist',
    phone: true,
    live: 'https://price-drop-hunter.pages.dev/',
  },
  {
    id: 'gold',
    title: 'Gold Tracker',
    repo: 'gold-tracker',
    category: 'Finance',
    description: 'Track gold purchases and see what your bars would be worth at today’s buyback price.',
    detail:
      'A personal gold journal for Antam, UBS, and Galeri 24 bars. Track purchases and sales, understand buyback spreads, and set price alerts. Your portfolio stays in your browser.',
    stack: ['JavaScript', 'Cloudflare Workers', 'Web Push'],
    private: true,
    theme: '#79501b',
    kind: 'Personal finance',
    alt: 'Gold Tracker showing the resale value and returns of a demo portfolio.',
    caption: 'Demo portfolio with sample prices',
    phone: true,
    live: 'https://gold-tracker.adji-kontak.workers.dev',
  },
  {
    id: 'rapi',
    title: 'Rapi',
    repo: 'coretax-helper',
    category: 'Everyday tools',
    description: 'Organize a year of freelance income and expenses for an Indonesian tax return.',
    detail:
      'A bilingual, local-first annual SPT preparation helper for Indonesian freelancers. Organize income and expenses, reconcile withholding slips, and prepare a filing packet. PDF reading happens on-device without retaining PDFs or extracted text. Independent of DJP; it does not submit tax returns.',
    stack: ['TypeScript', 'React', 'Vite', 'PDF.js'],
    private: true,
    theme: '#344942',
    kind: 'Freelance taxes',
    alt: 'Rapi’s annual filing summary with sample income and expenses.',
    caption: 'SPT overview with sample data',
    phone: true,
    live: 'https://coretax-helper.pages.dev/',
  },
  {
    id: 'sehati',
    title: 'Sehati',
    repo: 'family-monitoring',
    category: 'Everyday tools',
    description: 'Keep pregnancy visits, growth charts and immunizations in one family timeline.',
    detail:
      'A shared family health timeline for pregnancy visits, child growth, immunizations, supplements, and documents. Production uses a Rust Cloudflare Worker and D1, with a React/TypeScript frontend. The .NET/PostgreSQL API remains a reference backend. A record keeper and comparator, not a medical advisor. Family access is required; no private household records are included here.',
    stack: ['React', 'TypeScript', 'Rust', 'Cloudflare Workers', 'D1'],
    private: true,
    theme: '#145398',
    kind: 'Family health',
    alt: 'The Sehati public landing page introducing shared family health records.',
    caption: 'Public landing page',
    phone: true,
    live: 'https://sehati.adji-kontak.workers.dev/',
    liveRequiresSignIn: true,
  },
  {
    id: 'dashboard',
    title: 'Finance Dashboard',
    repo: 'finance-dashboard',
    category: 'Finance',
    description: 'Review WhatsApp transactions and manage shared accounts from the web.',
    detail:
      'The web companion to Finance Bot. Browse transactions, manage personal or shared accounts, invite members, and generate WhatsApp setup codes from a single dashboard.',
    stack: ['TypeScript', 'Next.js', 'Supabase'],
    private: false,
    theme: '#4e413a',
    kind: 'Personal finance',
    alt: 'Finance Dashboard’s monthly balance, earnings, spending and comparison chart.',
    caption: 'Monthly dashboard with sample transactions',
    phone: true,
    live: 'https://finance-dashboard-dusky-nine.vercel.app',
    liveRequiresSignIn: true,
  },
  {
    id: 'bot',
    title: 'Finance Bot',
    repo: 'finance-bot',
    category: 'Finance',
    description: 'Record an expense in a WhatsApp message and ask for a monthly summary.',
    detail:
      'A WhatsApp bot that records transactions in personal or shared finance accounts using natural language. Built with TypeScript on Cloudflare Workers, with Groq and Gemini adapters and Supabase/PostgreSQL storage.',
    stack: ['TypeScript', 'Cloudflare Workers', 'Supabase', 'PostgreSQL'],
    private: false,
    theme: '#086451',
    kind: 'WhatsApp automation',
    alt: 'Finance Bot’s actual summary response listing income, expenses and balance.',
    caption: 'Terminal output with sample transactions',
  },
  {
    id: 'stocks',
    title: 'Stock Recommendation',
    repo: 'StockRecommendation',
    category: 'Finance',
    description: 'Compare five scoring methods for Indonesian stocks in a local research tool.',
    detail:
      'A local research dashboard for Indonesian equities. Combines technical, fundamental, quantitative, machine-learning, and sentiment scorers with transparent per-method breakdowns. Research tooling, not brokerage execution.',
    stack: ['Python', 'FastAPI', 'Streamlit'],
    private: true,
    theme: '#363e93',
    kind: 'Market research',
    alt: 'The IDX Stock Recommendation dashboard with a sample verdict and method breakdown.',
    caption: 'Local Streamlit dashboard with sample results',
  },
  {
    id: 'momo',
    title: 'Momo Demo',
    repo: 'momo-demo',
    category: 'Experiments',
    description: 'A README with a project name. There’s no app to run yet.',
    detail: 'This repository contains a README only. There is no application or demo to run yet.',
    stack: [],
    private: true,
    theme: '#494453',
    kind: 'Repository',
    alt: 'The full Momo Demo README, which contains only the heading momo-demo.',
    caption: 'README only',
    status: 'README only',
  },
];

export const categories = [
  'All projects',
  'Finance',
  'Everyday tools',
  'Play & explore',
  'Experiments',
] as const;
export type Filter = (typeof categories)[number];
export const technologies = [...new Set(projects.flatMap((p) => p.stack))].sort((a, b) => a.localeCompare(b));
export function filterProjects(query: string, category: Filter, technology = ''): Project[] {
  const terms = query.toLowerCase().trim().split(/\s+/).filter(Boolean);
  return projects.filter(
    (p) =>
      (category === 'All projects' || p.category === category) &&
      (!technology || p.stack.includes(technology)) &&
      terms.every((term) =>
        `${p.title} ${p.repo} ${p.kind} ${p.description} ${p.detail} ${p.category} ${p.stack.join(' ')}`
          .toLowerCase()
          .includes(term),
      ),
  );
}
export const repoUrl = (project: Project) => `https://github.com/krisnaadji/${project.repo}`;

export const screenshot = (project: Project, phone = false) =>
  `/screens/${project.id}${phone && project.phone ? '-phone' : ''}.webp`;
