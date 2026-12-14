import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Klasör konuyu belirler: notlar/veritabanlari/indeksler.md → id "veritabanlari/indeksler".
const notlar = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/notlar' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    /** Konu içindeki sıra (1, 2, 3...). */
    order: z.number(),
    draft: z.boolean().default(false),
  }),
});

export const collections = { notlar };
