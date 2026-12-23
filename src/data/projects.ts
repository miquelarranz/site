/** A slide the project picture rotates to after `image`. */
export type Slide = {
  image: string;
  darkImage: string;
  alt: string;
} & (
  | {
      kind: 'closeup';
      /** Size of the capture, and the region of it that fills the frame (same pixels). */
      capture: { width: number; height: number };
      region: { x: number; y: number; width: number; height: number };
    }
  /** A phone screenshot that slides up over a blurred `image`. */
  | { kind: 'phone' }
);

export interface Project {
  name: string;
  description: string;
  labels: string[];
  /** Path under /public, e.g. /images/week.png. Placeholder shown if missing. */
  image?: string;
  /** Shown instead of `image` when the site is in dark mode. */
  darkImage?: string;
  /**
   * Turns the picture into a 15s rotation: `image`, then these two, 5s each.
   * Exactly two, because the CSS timings are written for three slides.
   */
  slides?: [Slide, Slide];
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
    slides: [
      {
        kind: 'closeup',
        image: '/images/diagrams-styling.png',
        darkImage: '/images/diagrams-styling-dark.png',
        alt: 'Styling a diagram element',
        capture: { width: 2560, height: 1600 },
        region: { x: 1217, y: 190, width: 1343, height: 840 },
      },
      {
        kind: 'phone',
        image: '/images/diagrams-phone.png',
        darkImage: '/images/diagrams-phone-dark.png',
        alt: 'Diagrams on a phone',
      },
    ],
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
