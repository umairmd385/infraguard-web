import { useEffect } from 'react';

// The production address; index.html, sitemap.xml and robots.txt repeat it.
const SITE = 'https://infraguard-web-lime.vercel.app';

interface PageMeta {
  title: string;
  description?: string;
}

function setMeta(name: string, content: string, attr: 'name' | 'property' = 'name') {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

/** Sets the document title and description/OG/Twitter meta for the current route. */
export function usePageMeta({ title, description }: PageMeta) {
  useEffect(() => {
    const previousTitle = document.title;
    document.title = title;
    setMeta('og:title', title, 'property');
    setMeta('twitter:title', title);
    // Each route is its own page to a search engine, not a copy of the home page.
    const url = SITE + window.location.pathname;
    document.head.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
    setMeta('og:url', url, 'property');

    let previousDescription: string | null = null;
    if (description) {
      previousDescription =
        document.head.querySelector('meta[name="description"]')?.getAttribute('content') ?? null;
      setMeta('description', description);
      setMeta('og:description', description, 'property');
      setMeta('twitter:description', description);
    }

    return () => {
      document.title = previousTitle;
      if (description && previousDescription !== null) {
        setMeta('description', previousDescription);
      }
    };
  }, [title, description]);
}
