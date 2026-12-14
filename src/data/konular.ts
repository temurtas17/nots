/**
 * Konu başlıkları. Her konunun notları src/content/notlar/<slug>/ klasöründe durur.
 * Sıra bu listedeki sıradır; yeni konu eklemek için buraya bir satır ve aynı adla bir klasör ekle.
 */
export const konular = [
  {
    slug: 'veri-yapilari-ve-algoritmalar',
    title: 'Veri Yapıları ve Algoritmalar',
    short: 'Big-O, diziler, hash, ağaçlar, graflar, sıralama ve sık görülen problem kalıpları.',
  },
  {
    slug: 'oop-ve-tasarim',
    title: 'Nesne Yönelimli Programlama ve Tasarım',
    short: 'OOP’nin dört temeli, SOLID ilkeleri ve en çok sorulan tasarım kalıpları.',
  },
  {
    slug: 'javascript-typescript',
    title: 'JavaScript ve TypeScript',
    short: 'Kapsam, closure, this, event loop, Promise ve TypeScript tip sistemi.',
  },
  {
    slug: 'frontend',
    title: 'Frontend ve Angular',
    short: 'Tarayıcı nasıl çizer, Angular’ın yapı taşları, change detection, RxJS ve sinyaller.',
  },
  {
    slug: 'backend',
    title: 'Backend, Node.js ve API',
    short: 'Node.js’in çalışma modeli, REST API tasarımı, kimlik doğrulama ve web güvenliği.',
  },
  {
    slug: 'veritabanlari',
    title: 'Veritabanları ve SQL',
    short: 'JOIN’ler, indeksler, transaction ve ACID, normalizasyon, SQL ile NoSQL farkı.',
  },
  {
    slug: 'ag-ve-web',
    title: 'Ağ ve Web Temelleri',
    short: 'Katmanlar, TCP ve UDP, bir isteğin yolculuğu, HTTP, HTTPS ve önbellek.',
  },
  {
    slug: 'isletim-sistemi',
    title: 'İşletim Sistemi ve Eşzamanlılık',
    short: 'Süreç ve iş parçacığı, bellek, yarış durumu, kilitlenme ve kilitler.',
  },
  {
    slug: 'sistem-tasarimi',
    title: 'Sistem Tasarımı',
    short: 'Ölçekleme, yük dengeleme, önbellek, kuyruklar, CAP ve örnek bir tasarım.',
  },
  {
    slug: 'git-test-devops',
    title: 'Git, Test ve DevOps',
    short: 'Git iş akışı, merge ve rebase, test türleri, Docker ve CI/CD.',
  },
  {
    slug: 'mulakat-hazirligi',
    title: 'Mülakat Hazırlığı',
    short: 'Kodlama sorusuna yaklaşım, davranışsal sorular ve STAR yöntemi, son hafta planı.',
  },
] as const;

export type KonuSlug = (typeof konular)[number]['slug'];
export type Konu = (typeof konular)[number];

export const konuBul = (slug: string) => konular.find((k) => k.slug === slug);
