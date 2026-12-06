import { useEffect } from 'react';
import { SeoMetadataPayload } from '../utils/seo';

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function removeMeta(attr: 'name' | 'property', key: string) {
  const el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (el) el.remove();
}

function upsertLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSeoHead(meta: SeoMetadataPayload) {
  useEffect(() => {
    if (typeof document === 'undefined') return;

    document.title = meta.title;
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'robots', meta.robots);
    upsertLink('canonical', meta.canonicalUrl);

    upsertMeta('property', 'og:type', meta.ogType);
    upsertMeta('property', 'og:site_name', 'LUMEA');
    upsertMeta('property', 'og:locale', 'en_IN');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', meta.canonicalUrl);
    upsertMeta('property', 'og:image', meta.ogImage);

    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', meta.ogImage);

    if (meta.ogType === 'product' && meta.priceAmount) {
      upsertMeta('property', 'product:price:amount', meta.priceAmount);
      upsertMeta('property', 'product:price:currency', meta.priceCurrency || 'INR');
      upsertMeta('property', 'product:availability', 'instock');
      upsertMeta('property', 'product:brand', 'LUMEA');
    } else {
      removeMeta('property', 'product:price:amount');
      removeMeta('property', 'product:price:currency');
      removeMeta('property', 'product:availability');
      removeMeta('property', 'product:brand');
    }

    const scriptId = 'lumea-dynamic-jsonld';
    let scriptEl = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.id = scriptId;
      scriptEl.type = 'application/ld+json';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(meta.jsonLd);
  }, [meta]);
}
