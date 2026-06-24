import routes from './routes.json';

export const SITE_ORIGIN = 'https://mimika.com.br';

export type SeoRoute = {
  path: string;
  title: string;
  description: string;
};

export const SEO_ROUTES = routes as SeoRoute[];

export function canonicalUrl(path: string): string {
  if (path === '/') return `${SITE_ORIGIN}/`;
  return `${SITE_ORIGIN}${path.replace(/\/$/, '')}`;
}

export function getSeoForPath(path: string): SeoRoute {
  return SEO_ROUTES.find((route) => route.path === path) ?? SEO_ROUTES[0];
}

/** Routes that receive a static HTML file at build time (excluding homepage). */
export const PRERENDER_PATHS = SEO_ROUTES.filter((route) => route.path !== '/').map(
  (route) => route.path,
);
