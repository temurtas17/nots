import { getCollection, type CollectionEntry } from 'astro:content';
import { konular } from '../data/konular';

export type Not = CollectionEntry<'notlar'>;

/** "veritabanlari/indeksler" → { konu: "veritabanlari", slug: "indeksler" } */
export function parcala(id: string) {
  const [konu, ...rest] = id.split('/');
  return { konu, slug: rest.join('/') };
}

export const notUrl = (n: Not) => `/${n.id}/`;
export const konuUrl = (slug: string) => `/${slug}/`;

/** Bir konunun yayındaki notları, sırasıyla. */
export async function konuNotlari(konu: string) {
  const all = await getCollection('notlar', (n) => parcala(n.id).konu === konu && !n.data.draft);
  return all.sort((a, b) => a.data.order - b.data.order);
}

/** Bütün konular ve notları; notu olmayan konular atlanır. */
export async function tumKonular() {
  const out = [];
  for (const k of konular) {
    const notlar = await konuNotlari(k.slug);
    if (notlar.length) out.push({ ...k, notlar });
  }
  return out;
}

/** Okuma süresi (dk). SVG ve kod blokları sayılmaz. */
export function okumaSuresi(body = '') {
  const text = body
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 130)); // teknik metin: dakikada ~130 kelime
}
