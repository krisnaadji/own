export type Category = 'Finance' | 'Everyday tools' | 'Play & explore';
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
  screens: { id: string; alt: string; caption: string }[];
  phone?: boolean;
  live?: string;
  liveRequiresSignIn?: boolean;
};

// Public portfolio: only include screen captures from fresh sessions or demo fixtures.
export const projects: Project[] = [
  {
    id: 'sehati',
    title: 'Sehati',
    repo: 'family-monitoring',
    category: 'Everyday tools',
    description: 'Keep pregnancy visits, growth charts and immunizations in one family timeline.',
    detail:
      'Share pregnancy visits, growth charts and immunizations with family members. Sehati keeps records; it does not give medical advice.',
    stack: ['React', 'TypeScript', 'Rust', 'Cloudflare Workers', 'D1'],
    private: true,
    theme: '#145398',
    kind: 'Family health',
    screens: [
      {
        id: 'sehati',
        alt: 'Sehati’s family dashboard showing a sample household’s upcoming visits and health timeline.',
        caption: 'Family dashboard with sample data',
      },
      {
        id: 'sehati-growth',
        alt: 'A child’s sample weight history plotted against the WHO growth bands.',
        caption: 'Growth chart with sample readings',
      },
      {
        id: 'sehati-landing',
        alt: 'The Sehati public landing page introducing shared family health records.',
        caption: 'Public landing page',
      },
    ],
    phone: true,
    live: 'https://sehati.adji-kontak.workers.dev/',
    liveRequiresSignIn: true,
  },
  {
    id: 'loop',
    title: 'Loop Lab',
    repo: 'control-loop-playground',
    category: 'Play & explore',
    description: 'Tune a PID controller and see how a simulated drone responds to a push.',
    detail:
      'Tune PID gains and see how a hovering drone, a line-following robot and an inverted pendulum respond in real time.',
    stack: ['TypeScript', 'React', 'Vite'],
    private: true,
    theme: '#006554',
    kind: 'Control systems',
    screens: [
      {
        id: 'loop',
        alt: 'A 3D drone climbing toward its target altitude with controls for PID gains and the target.',
        caption: 'Hovering drone simulation',
      },
      {
        id: 'loop-line',
        alt: 'A 3D robot following a curved path with its position, target and tracking error displayed.',
        caption: 'Line follower simulation',
      },
    ],
    phone: true,
    live: 'https://loop-lab-8tc.pages.dev/',
  },
  {
    id: 'garasi',
    title: 'Garasi',
    repo: 'vehicle-tax-service-log',
    category: 'Everyday tools',
    description: 'See when your car needs a service, a tax payment or a new plate.',
    detail:
      'Track STNK tax, plate renewals and service history for cars and motorbikes in Indonesia. Export reminders to your calendar.',
    stack: ['TypeScript', 'React', 'PWA'],
    private: true,
    theme: '#2d5a9a',
    kind: 'Vehicle log',
    screens: [
      {
        id: 'garasi',
        alt: 'Garasi shows an illustrated Honda Brio RS with tax, insurance and service reminders.',
        caption: 'Vehicle overview with sample data',
      },
      {
        id: 'garasi-calendar',
        alt: 'Garasi’s calendar with the upcoming vehicle tax deadline for a sample car.',
        caption: 'Service and tax calendar',
      },
    ],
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
      'Watch Tokopedia and Shopee prices over time. Set a target for each item and get Telegram alerts when the price drops.',
    stack: ['TypeScript', 'React', 'Cloudflare Pages', 'Cloudflare Workers', 'PWA'],
    private: true,
    theme: '#ac3f16',
    kind: 'Shopping assistant',
    screens: [
      {
        id: 'hunter',
        alt: 'Price Drop Hunter showing the price history of a pair of wireless headphones.',
        caption: 'Example watchlist',
      },
      {
        id: 'hunter-product',
        alt: 'The product form for a store link, current price and target price.',
        caption: 'Add a price alert',
      },
    ],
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
      'Track purchases and sales of Antam, UBS and Galeri 24 bars. Compare buyback prices and set alerts without uploading your holdings.',
    stack: ['JavaScript', 'Cloudflare Workers', 'Web Push'],
    private: true,
    theme: '#79501b',
    kind: 'Personal finance',
    screens: [
      {
        id: 'gold',
        alt: 'Gold Tracker showing the resale value and returns of a demo portfolio.',
        caption: 'Demo portfolio with sample prices',
      },
      {
        id: 'gold-holdings',
        alt: 'The demo gold inventory lists purchase weights, buyback values and transaction history.',
        caption: 'Sample holdings and purchase history',
      },
    ],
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
      'Prepare an annual SPT with freelance income and withholding slips. Rapi reads PDFs on your device and does not submit tax returns.',
    stack: ['TypeScript', 'React', 'Vite', 'PDF.js'],
    private: true,
    theme: '#344942',
    kind: 'Freelance taxes',
    screens: [
      {
        id: 'rapi',
        alt: 'Rapi’s annual filing summary with sample income and expenses.',
        caption: 'SPT overview with sample data',
      },
      {
        id: 'rapi-transactions',
        alt: 'Rapi’s transaction list with example freelance income and withheld taxes.',
        caption: 'Sample income and transactions',
      },
    ],
    phone: true,
    live: 'https://coretax-helper.pages.dev/',
  },
  {
    id: 'dashboard',
    title: 'Finance Dashboard',
    repo: 'finance-dashboard',
    category: 'Finance',
    description: 'Review WhatsApp transactions and manage shared accounts from the web.',
    detail:
      'Review Finance Bot transactions, invite people to a shared account and generate WhatsApp setup codes from your browser.',
    stack: ['TypeScript', 'Next.js', 'Supabase'],
    private: false,
    theme: '#4e413a',
    kind: 'Personal finance',
    screens: [
      {
        id: 'dashboard',
        alt: 'Finance Dashboard’s monthly balance, earnings, spending and comparison chart.',
        caption: 'Monthly dashboard with sample transactions',
      },
      {
        id: 'dashboard-entry',
        alt: 'The expense entry form with amount, date, category and description.',
        caption: 'New transaction form',
      },
    ],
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
      'Send a WhatsApp message to record income or expenses in a personal or shared account, then ask for a summary.',
    stack: ['TypeScript', 'Cloudflare Workers', 'Supabase', 'PostgreSQL'],
    private: false,
    theme: '#086451',
    kind: 'WhatsApp automation',
    screens: [
      {
        id: 'bot',
        alt: 'Finance Bot’s actual summary response listing income, expenses and balance.',
        caption: 'Terminal output with sample transactions',
      },
      {
        id: 'bot-help',
        alt: 'Finance Bot’s help response with examples of how to record income and expenses.',
        caption: 'Help command excerpt',
      },
    ],
  },
  {
    id: 'stocks',
    title: 'Stock Recommendation',
    repo: 'StockRecommendation',
    category: 'Finance',
    description: 'Trace a research idea about an Indonesian stock back to its sources.',
    detail:
      'Review a stock scenario, compare supporting and conflicting evidence, and inspect the original sources in a local workspace.',
    stack: ['React', 'TypeScript', 'Python', 'FastAPI', 'SQLite'],
    private: true,
    theme: '#363e93',
    kind: 'Market research',
    screens: [
      {
        id: 'stocks',
        alt: 'The research desk showing a sample BBCA case and evidence for and against its hypothesis.',
        caption: 'Research desk with a sample case',
      },
      {
        id: 'stocks-source',
        alt: 'The source drawer showing a sample news excerpt, its origin and when it was retrieved.',
        caption: 'Source details for a sample news item',
      },
    ],
    phone: true,
  },
  {
    id: 'own',
    title: 'Own',
    repo: 'own',
    category: 'Play & explore',
    description: 'Explore this portfolio’s 12 projects on a 3D workbench.',
    detail:
      'Pick a disk from the shelf to preview a project on the monitor. Scroll down to meet the rover and find my contact details.',
    stack: ['React', 'TypeScript', 'Canvas', 'Lenis'],
    private: false,
    theme: '#234184',
    kind: 'Interactive portfolio',
    screens: [
      {
        id: 'own',
        alt: 'A retro monitor showing Sehati beside a small rover, with a shelf of project disks below.',
        caption: 'Workbench with Sehati selected',
      },
      {
        id: 'own-rover',
        alt: 'The About panel with the KAS rover, a short bio, email and GitHub links.',
        caption: 'About and contact details',
      },
    ],
    phone: true,
  },
  {
    id: 'garage',
    title: 'Bengkel Warisan',
    repo: 'bengkel-warisan',
    category: 'Play & explore',
    description: 'Inherit a workshop, repair vehicles and build a crew to keep it running.',
    detail:
      'Run a workshop in your browser. Diagnose faults, source parts and hire a crew to keep three repair bays busy.',
    stack: ['GDScript', 'Godot', 'Cloudflare Workers', 'D1'],
    private: true,
    theme: '#214fe5',
    kind: 'Garage simulator',
    screens: [
      {
        id: 'garage',
        alt: 'Bengkel Warisan’s 3D workshop with three cars in the repair bays and an active job sheet.',
        caption: 'In-game view',
      },
      {
        id: 'garage-repair',
        alt: 'A close-up of the vehicle and the options to inspect and replace its battery.',
        caption: 'Under the hood',
      },
      {
        id: 'garage-store',
        alt: 'The workshop store displaying replacement parts, prices and stock levels.',
        caption: 'Parts store',
      },
    ],
    live: 'https://garage-sim.adji-kontak.workers.dev',
  },
  {
    id: 'daily',
    title: 'Daily Games',
    repo: 'daily-games',
    category: 'Play & explore',
    description: 'Swap letters in Word Weave or connect colored paths in Conduit.',
    detail:
      'Swap letters in Word Weave or connect paths in Conduit. Return to earlier puzzles in the archive and track your progress.',
    stack: ['C# / .NET', 'React', 'TypeScript'],
    private: true,
    theme: '#6b39c6',
    kind: 'Puzzle games',
    screens: [
      {
        id: 'daily',
        alt: 'The Word Weave tile puzzle with its swap counter, hints and timer.',
        caption: 'Word Weave with a sample puzzle',
      },
      {
        id: 'daily-picker',
        alt: 'The puzzle picker offering Word Weave and Conduit.',
        caption: 'Daily puzzle selection',
      },
    ],
    phone: true,
    live: 'https://daily-games.adji-kontak.workers.dev/',
  },
];

export const categories = ['All projects', 'Finance', 'Everyday tools', 'Play & explore'] as const;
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

export const screenshot = (project: Project, phone = false, index = 0) =>
  `/screens/${project.screens[index].id}${phone && project.phone ? '-phone' : ''}.webp`;
