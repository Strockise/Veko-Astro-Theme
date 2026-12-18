// Global site settings. Edit these values to rebrand the theme.

export const site = {
  name: 'Veko',
  title: 'Veko - Creative Digital Agency Astro Theme',
  description:
    'Veko is a premium digital agency Astro theme featuring responsive layouts, project showcases, service pages, blogs, and modern design.',
  ogImage: '/images/open_graph.webp',
  email: 'hello@example.com',
};

export interface NavLink {
  label: string;
  href: string;
}

// Main navigation (desktop sidebar menu and mobile menu).
export const navLinks: NavLink[] = [
  { label: 'Home', href: '/' },
  { label: 'About', href: '/about' },
  { label: 'Service', href: '/#service' },
  { label: 'Projects', href: '/project' },
  { label: 'Blogs', href: '/blog' },
  { label: 'Contact', href: '/contact' },
];

// Social links in the footer. Point these at your own profiles.
export const socialLinks = {
  x: 'https://x.com',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  linkedin: 'https://linkedin.com',
};

// Contact form endpoint (e.g. Formspree, Basin, Getform). When empty, the
// form only shows its success message and nothing is sent.
export const formEndpoint: string = import.meta.env.PUBLIC_FORM_ENDPOINT ?? '';
