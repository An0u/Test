import { load } from 'cheerio';
import type { Listing } from '../types';
import type { Provider, ProviderFetchOptions } from './base';
import { randomUUID } from 'crypto';

function parsePrice(text?: string): number | undefined {
  if (!text) return undefined;
  const num = text.replace(/[^0-9.]/g, '');
  return num ? Number(num) : undefined;
}

export const DaftProvider: Provider = {
  id: 'daft',
  name: 'Daft',
  async fetchListings(opts: ProviderFetchOptions): Promise<Listing[]> {
    const params = new URLSearchParams();
    if (opts.query) params.set('q', opts.query);
    const url = `https://www.daft.ie/property-for-rent?${params.toString()}`;

    const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
    if (!res.ok) return [];
    const html = await res.text();
    const $ = load(html);

    const results: Listing[] = [];
    // Very loose selectors; sites change frequently. This is best-effort.
    $('a.Card__StyledLink, a[data-testid="result-card"]').each((_, el) => {
      const anchor = $(el);
      const href = anchor.attr('href');
      const card = anchor.closest('article, div');
      const title = card.find('[data-testid="address"], h2, h3').first().text().trim() || 'Property';
      const priceText = card.find('[data-testid="price"], .Price__StyledWrapper, .price').first().text().trim();
      const address = card.find('[data-testid="address"]').first().text().trim() || title;
      const thumb = card.find('img').attr('src') || card.find('img').attr('data-src') || undefined;
      if (!href) return;

      const urlAbs = href.startsWith('http') ? href : `https://www.daft.ie${href}`;
      results.push({
        id: randomUUID(),
        provider: 'daft',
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
