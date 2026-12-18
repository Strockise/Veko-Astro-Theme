// Mirrors Webflow's behaviour of marking every link to the current page with
// `w--current` + aria-current="page".

function normalize(path: string): string {
  const p = path.replace(/\/+$/, '');
  return p === '' ? '/' : p;
}

export function isCurrent(href: string, pathname: string): boolean {
  if (!href.startsWith('/') || href.includes('#')) return false;
  return normalize(href) === normalize(pathname);
}

/** Spread onto an <a>: `<a {...linkState(href, Astro.url.pathname, 'nav-link-block w-inline-block')}>` */
export function linkState(href: string, pathname: string, className: string) {
  const current = isCurrent(href, pathname);
  return {
    href,
    class: current ? `${className} w--current` : className,
    'aria-current': current ? ('page' as const) : undefined,
  };
}
