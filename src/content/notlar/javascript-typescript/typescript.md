---
title: TypeScript
description: type ile interface, union ve daraltma, generics, yardımcı tipler, any / unknown / never ve yapısal tip sistemi.
order: 3
---

> **Kısaca:** TypeScript, JavaScript'e **derleme zamanında** tip kontrolü ekler; tipler çalışma anında **silinir**. Tip sistemi **yapısaldır**: iki tipin adı değil, şekli önemlidir. En çok sorulanlar: `type` ile `interface` farkı, `any` ile `unknown` farkı, generics ve tip daraltma.

## type mı, interface mi?

```ts
interface Kullanici { id: number; ad: string; }
type Kullanici2 = { id: number; ad: string };
```

| | `interface` | `type` |
|---|---|---|
| Nesne şekli | ✓ | ✓ |
| Union, tuple, primitive takma adı | ✗ | ✓ `type Id = string \| number` |
| Genişletme | `extends` | `&` (intersection) |
| Aynı adla tekrar tanımlayınca | **birleşir** (declaration merging) | hata |
| Ne zaman | nesne ve sınıf sözleşmeleri, kütüphane API'leri | union'lar, türetilmiş tipler |

Pratikte ikisi de olur; ekipte tutarlı olmak önemlidir.

## Union, intersection ve daraltma

```ts
type Durum = 'yukleniyor' | 'basarili' | 'hata';        // literal union

type Sonuc =
  | { durum: 'basarili'; veri: string[] }
  | { durum: 'hata'; mesaj: string };                    // ayrımlı (discriminated) union

function goster(s: Sonuc) {
  if (s.durum === 'basarili') return s.veri.length;      // burada s.veri var
  return s.mesaj;                                        // burada s.mesaj var
}
```

**Daraltma** (narrowing) yolları: `typeof x === 'string'`, `x instanceof Date`, `'alan' in x`, eşitlik kontrolü ve kendi **tip koruyucun**:

```ts
function kullaniciMi(x: unknown): x is Kullanici {
  return typeof x === 'object' && x !== null && 'id' in x && 'ad' in x;
}
```

## any, unknown, never

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 210" role="img" aria-label="Tip hiyerarşisi: en üstte unknown, ortada string, number, boolean ve nesneler, en altta never. any ise kontrolleri kapatarak dışarıda duruyor.">
<rect class="box hl" x="80" y="10" width="400" height="40" rx="6"/><text class="c b" x="280" y="30">unknown</text><text class="l sm mut sans" x="492" y="30">her değer atanabilir,</text><text class="l sm mut sans" x="492" y="46">kontrolsüz kullanılamaz</text>
<rect class="box" x="80" y="86" width="90" height="36" rx="6"/><text class="c sm" x="125" y="104">string</text>
<rect class="box" x="183" y="86" width="90" height="36" rx="6"/><text class="c sm" x="228" y="104">number</text>
<rect class="box" x="286" y="86" width="90" height="36" rx="6"/><text class="c sm" x="331" y="104">boolean</text>
<rect class="box" x="389" y="86" width="91" height="36" rx="6"/><text class="c sm" x="434" y="104">{...}, []</text>
<rect class="box" x="80" y="160" width="400" height="40" rx="6"/><text class="c b" x="280" y="180">never</text><text class="l sm mut sans" x="492" y="174">hiçbir değer;</text><text class="l sm mut sans" x="492" y="190">imkânsız durum</text>
<line class="ln" x1="125" y1="50" x2="125" y2="86"/><line class="ln" x1="228" y1="50" x2="228" y2="86"/><line class="ln" x1="331" y1="50" x2="331" y2="86"/><line class="ln" x1="434" y1="50" x2="434" y2="86"/>
<line class="ln" x1="125" y1="122" x2="125" y2="160"/><line class="ln" x1="228" y1="122" x2="228" y2="160"/><line class="ln" x1="331" y1="122" x2="331" y2="160"/><line class="ln" x1="434" y1="122" x2="434" y2="160"/>
<rect class="box bad" x="0" y="86" width="56" height="36" rx="6"/><text class="c b" x="28" y="104">any</text>
<text class="c sm badt sans" x="28" y="140">kontrol</text><text class="c sm badt sans" x="28" y="156">yok</text>
</svg>
</div>
<figcaption>unknown en üstteki güvenli tip, never en alttaki boş tip. any hiyerarşiyi tamamen devre dışı bırakır.</figcaption>
</figure>

- **`any`:** Tip kontrolünü kapatır. Her şey atanır, her şey çağrılır. Hatayı çalışma anına erteler; mümkünse kullanma.
- **`unknown`:** “Ne olduğunu bilmiyorum.” Her şey atanabilir ama **daraltmadan** kullanılamaz. Dışarıdan gelen veri (`JSON.parse`, API cevabı, `catch (e)`) için doğru tip budur.
- **`never`:** Hiç oluşmayacak değer. Hep hata fırlatan fonksiyonun dönüş tipi ve **eksik durum kontrolü**:

```ts
function ikon(d: Durum) {
  switch (d) {
    case 'yukleniyor': return '⏳';
    case 'basarili':   return '✓';
    case 'hata':       return '✗';
    default: const _kontrol: never = d; // Durum'a yeni değer eklenip burası unutulursa derleme hatası
  }
}
```

## Generics

Tipi parametre olarak alan fonksiyon ve sınıflar; **tip bilgisini kaybetmeden** yeniden kullanım sağlar:

```ts
function ilk<T>(dizi: T[]): T | undefined { return dizi[0]; }
ilk([1, 2]);      // number | undefined
ilk(['a', 'b']);  // string | undefined

// Kısıt: T'nin en azından id'si olmalı
function idyeGore<T extends { id: number }>(liste: T[], id: number) {
  return liste.find((x) => x.id === id);
}

// API cevabı sarmalayıcısı
interface ApiCevabi<T> { veri: T; sayfa: number; toplam: number; }
const cevap: ApiCevabi<Kullanici[]> = await http.get(...);
```

Angular'da `HttpClient.get<Kullanici[]>(url)`, `Observable<T>`, `signal<T>()` hep generic'tir.

## Yardımcı tipler (utility types)

| Tip | Ne yapar | Örnek |
|---|---|---|
| `Partial<T>` | bütün alanları opsiyonel yapar | güncelleme isteği gövdesi |
| `Required<T>` | bütün alanları zorunlu yapar | |
| `Readonly<T>` | alanları salt okunur yapar | durum (state) nesneleri |
| `Pick<T, 'a' \| 'b'>` | sadece seçilen alanlar | liste görünümü için özet |
| `Omit<T, 'sifre'>` | seçilen alanlar hariç | şifresiz kullanıcı DTO'su |
| `Record<K, V>` | anahtarları K, değerleri V olan nesne | `Record<Durum, string>` |
| `ReturnType<typeof f>` | fonksiyonun dönüş tipi | |
| `Awaited<P>` | Promise'in içindeki tip | |

## Yapısal tip sistemi (structural typing)

TypeScript tipleri **adına göre değil şekline göre** karşılaştırır (“ördek gibi yürüyor ve vaklıyorsa ördektir”):

```ts
interface Nokta { x: number; y: number; }
const p = { x: 1, y: 2, z: 3 };
const n: Nokta = p; // geçerli: p'nin x ve y'si var (fazlası sorun değil)
```

Java ve C#'taki **isimsel** (nominal) sistemden farkı budur. (Not: Doğrudan nesne literali yazarken fazladan alan hata verir: `const n: Nokta = { x: 1, y: 2, z: 3 }`.)

## Kendini sına

<details>
<summary>TypeScript tipleri çalışma anında kontrol edilir mi?</summary>

Hayır. Derlemede silinir. API'den gelen JSON'u `as Kullanici` diye işaretlemek onu doğrulamaz; sadece derleyiciye söz verirsin. Çalışma anı doğrulaması için kendi tip koruyucun ya da Zod gibi şema kütüphaneleri gerekir.

</details>

<details>
<summary><code>as</code> (type assertion) ne zaman tehlikelidir?</summary>

Derleyiciyi susturur ama gerçeği değiştirmez. Yanlış bir `as` çalışma anında `undefined` hatalarına yol açar. Önce daraltmayı dene; `as` sadece derleyicinin bilemeyeceği ama senin kesin bildiğin durumlarda (ör. DOM elemanının türü) kullanılmalı. `!` (non-null assertion) için de aynısı geçerli.

</details>

<details>
<summary>enum yerine ne kullanılabilir?</summary>

Literal union (`type Yon = 'kuzey' | 'guney'`) ya da `as const` nesne. Union'lar çalışma anında kod üretmez ve daha hafiftir. `enum` hem tip hem çalışma anı nesnesi üretir; sayısal enum'lar ters eşleme gibi sürprizler içerir.

</details>
