export interface Project {
  name: string;
  description: string;
  labels: string[];
  /** Path under /public, e.g. /images/week.png. Placeholder shown if missing. */
  image?: string;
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
    repo: 'https://github.com/miquelarranz/week',
  },
];
