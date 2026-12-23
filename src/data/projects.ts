export interface Project {
  name: string;
  description: string;
  labels: string[];
  /** Path under /public, e.g. /images/week.png. Placeholder shown if missing. */
  image?: string;
  /** Shown instead of `image` when the site is in dark mode. */
  darkImage?: string;
  /** Live site; no "Visit" link when absent. */
  url?: string;
  /** Source repo; no "GitHub" link when absent. */
  repo?: string;
}

export const projects: Project[] = [
  {
    name: 'Week',
    description:
      'An app I use day to day to organize my tasks, based on the Eisenhower matrix.',
    labels: ['TypeScript', 'MCP'],
    image: '/images/week.png',
    url: 'https://week.miquelarranz.com',
    repo: 'https://github.com/miquelarranz/week',
  },
  {
    name: 'Diagrams',
    description:
      'A diagram builder where I write PlantUML next to a live preview, and Claude can edit the files too.',
    labels: ['PlantUML', 'React', 'MCP'],
    image: '/images/diagrams.png',
    darkImage: '/images/diagrams-dark.png',
    url: 'https://diagrams.miquelarranz.com',
    repo: 'https://github.com/miquelarranz/diagrams',
  },
  {
    name: 'Brew',
    description:
      'A coffee log for the bags I buy and the V60 and espresso brews I make, keeping the best recipe for each.',
    labels: ['Astro', 'TypeScript', 'Postgres'],
    image: '/images/brew.png',
    url: 'https://brew.miquelarranz.com',
    repo: 'https://github.com/miquelarranz/brew',
  },
];
