import { load } from 'cheerio';
import type { Listing } from '../types';
import type { Provider, ProviderFetchOptions } from './base';
import { randomUUID } from 'crypto';

function parsePrice(text?: string): number | undefined {
  if (!text) return undefined;
  const num = text.replace(/[^0-9.]/g, '');
  return num ? Number(num) : undefined;
}

export const MyHomeProvider: Provider = {
  id: 'myhome',
  name: 'MyHome',
  async fetchListings(opts: ProviderFetchOptions): Promise<Listing[]> {
    const params = new URLSearchParams();
    if (opts.query) params.set('fromSearchBox', opts.query); // site-specific param name often varies
    const url = `https://www.myhome.ie/residential/ireland/property-for-rent?${params.toString()}`;

    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return [];
    const html = await res.text();
    const $ = load(html);

    const results: Listing[] = [];
    $('a.PropertyListingCard__link, a[class*="PropertyListingCard"], a[href*="/rentals/"]').each((_, el) => {
      const anchor = $(el);
      const href = anchor.attr('href');
      const card = anchor.closest('article, div');
      const title = card.find('h2, h3').first().text().trim() || 'Property';
      const priceText = card.find('.PropertyListingCard__price, .price').first().text().trim();
      const address = card.find('.PropertyListingCard__address, .address, h2, h3').first().text().trim() || title;
      const thumb = card.find('img').attr('src') || card.find('img').attr('data-src') || undefined;
      if (!href) return;
      const urlAbs = href.startsWith('http') ? href : `https://www.myhome.ie${href}`;
      results.push({
        id: randomUUID(),
        provider: 'myhome',
        title,
        url: urlAbs,
        price: parsePrice(priceText),
        address,
        thumbnail: thumb,
        createdAt: new Date().toISOString(),
      });
    });

    return results;
  },
};
