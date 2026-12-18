// Services shown on the home page. Each service lists the projects whose
// CMS `category` equals `projectCategory`.

export interface Service {
  title: string;
  summary: string;
  features: string[];
  projectCategory: string;
}

export const services: Service[] = [
  {
    title: 'UI/UX Design',
    summary: 'We bring your ideas to life through strategy, design, and development.',
    features: ['User-first Approach', 'Pixel-perfect Interfaces', 'Prototyping & Testing'],
    projectCategory: 'UI/UX Design',
  },
  {
    title: 'Web Development',
    summary: 'Fast, scalable, and modern websites built for performance.',
    features: ['CMS & Webflow Experts', 'Performance Optimized', 'Secure & Scalable'],
    projectCategory: 'Web Development',
  },
  {
    title: 'Motion Design',
    summary: 'Bring your ideas to life with animations that engage and inspire.',
    features: ['Interactive Animations', 'Explainer Videos', 'Brand-focused Animation'],
    projectCategory: 'Motion Design',
  },
  {
    title: 'Logo & Branding',
    summary: 'Build a brand that tells your story and connects with your audience.',
    features: ['Logo & Visual Identity', 'Brand Guidelines', 'Strategic Positioning'],
    projectCategory: 'Logo & Branding',
  },
];
