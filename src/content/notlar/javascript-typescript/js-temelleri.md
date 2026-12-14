---
title: JavaScript temelleri
description: var/let/const, hoisting, kapsam, closure, this, değer ve referans, == ile ===. Mülakatların en sevdiği “bu kod ne yazdırır?” soruları.
order: 1
---

> **Kısaca:** `let`/`const` blok kapsamlıdır, `var` fonksiyon kapsamlıdır ve yukarı taşınır (hoisting). **Closure**, bir fonksiyonun tanımlandığı yerdeki değişkenleri hatırlamasıdır. `this`, fonksiyonun **nasıl çağrıldığına** göre belirlenir (arrow function hariç). Primitive'ler **değerle**, nesneler **referansla** taşınır.

## var, let, const

| | `var` | `let` | `const` |
|---|---|---|---|
| Kapsam | fonksiyon | **blok** `{ }` | **blok** |
| Yeniden atama | evet | evet | **hayır** |
| Hoisting | evet, `undefined` ile | evet, ama **TDZ** | evet, ama **TDZ** |
| Aynı adla tekrar tanımlama | evet | hayır | hayır |

- **Hoisting:** Tanımlar, kod çalışmadan önce kapsamın başına “taşınır”. `var` ile tanımlanan değişken başta `undefined`'dır. `let`/`const` da taşınır ama tanım satırına kadar **geçici ölü bölgededir** (temporal dead zone); erişilirse `ReferenceError` verir.
- **`const` nesneyi dondurmaz:** `const a = [1]; a.push(2)` çalışır. Sadece değişkene yeniden atama yasaktır. Gerçekten dondurmak için `Object.freeze` (sığ).
- Fonksiyon **bildirimleri** (`function f() {}`) gövdesiyle birlikte taşınır; tanımdan önce çağrılabilir. Fonksiyon **ifadeleri** (`const f = () => {}`) taşınmaz.

### Klasik soru: döngüde setTimeout

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));
// 3 3 3  → tek bir i var, zamanlayıcılar çalıştığında döngü bitmiş

for (let i = 0; i < 3; i++) setTimeout(() => console.log(i));
// 0 1 2  → let her turda yeni bir i oluşturur
```

## Değer ve referans

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 170" role="img" aria-label="Solda primitive: b = a yapınca 5 kopyalanır, iki ayrı kutu. Sağda nesne: o2 = o1 yapınca iki değişken de aynı nesneyi gösterir.">
<text class="sans b sm" x="0" y="10">Primitive: değer kopyalanır</text>
<text class="c b" x="14" y="58">a</text><rect class="box" x="30" y="40" width="70" height="36" rx="4"/><text class="c" x="65" y="58">5</text>
<text class="c b" x="14" y="118">b</text><rect class="box ok" x="30" y="100" width="70" height="36" rx="4"/><text class="c" x="65" y="118">5</text>
<text class="sm l mut" x="116" y="58">let b = a</text><text class="sm l mut" x="116" y="118">b++ → a hâlâ 5</text>
<line class="grid" x1="280" y1="0" x2="280" y2="160"/>
<text class="sans b sm" x="300" y="10">Nesne: referans kopyalanır</text>
<text class="c b" x="318" y="58">o1</text><rect class="box" x="340" y="40" width="56" height="36" rx="4"/><circle class="dot" cx="368" cy="58" r="3.5"/>
<text class="c b" x="318" y="118">o2</text><rect class="box" x="340" y="100" width="56" height="36" rx="4"/><circle class="dot" cx="368" cy="118" r="3.5"/>
<text class="c sm mut" x="550" y="46">bellekteki nesne</text>
<rect class="box warm" x="480" y="60" width="140" height="56" rx="8"/><text class="c" x="550" y="88">{ x: 1 }</text>
<line class="ln arr" x1="368" y1="58" x2="476" y2="78"/><line class="ln arr" x1="368" y1="118" x2="476" y2="100"/>
<text class="sm l mut" x="300" y="160">o2.x = 9 → o1.x de 9 olur</text>
</svg>
</div>
</figure>

- **Primitive:** `string`, `number`, `boolean`, `null`, `undefined`, `bigint`, `symbol`. Değişmezdir (immutable); kopyalanınca bağımsızdır.
- **Nesne** (dizi, fonksiyon, `Date`...): değişken nesnenin **adresini** tutar. Fonksiyona nesne verirsen fonksiyon içindeki değişiklik dışarıyı etkiler.
- **Kopyalama:** `{ ...o }` ve `[...a]` **sığ** (shallow) kopyadır; iç içe nesneler hâlâ ortaktır. Derin kopya için `structuredClone(o)`.
- `===` nesnelerde **içeriği değil adresi** karşılaştırır: `{} === {}` → `false`.

## Kapsam ve closure

Her fonksiyon kendi **kapsamını** (scope) oluşturur ve iç fonksiyonlar dıştaki değişkenleri görebilir (**lexical scope**: kodun *yazıldığı* yere göre). **Closure**, iç fonksiyonun, dış fonksiyon bittikten sonra bile o değişkenleri **hatırlamasıdır**:

```js
function sayacOlustur() {
  let sayi = 0;                 // dışarıdan erişilemez
  return () => ++sayi;          // sayi'yı hatırlar
}
const sayac = sayacOlustur();
sayac(); // 1
sayac(); // 2
```

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 200" role="img" aria-label="Global kapsamda sayac değişkeni, bitmiş olan sayacOlustur kapsamındaki arttır fonksiyonunu gösteriyor. Fonksiyon sayi değişkenine erişmeye devam ediyor.">
<rect class="box" x="0" y="0" width="390" height="196" rx="8"/>
<text class="sm mut sans" x="14" y="20">Global kapsam</text>
<text class="sm" x="14" y="46">const sayac = </text><circle class="dot" cx="130" cy="42" r="3.5"/>
<rect class="box warm ghost" x="20" y="64" width="350" height="120" rx="8"/>
<text class="sm mut sans" x="34" y="84">sayacOlustur() kapsamı (bitti, silinmedi)</text>
<text class="sm" x="34" y="110">let sayi = 2</text>
<rect class="box hl" x="160" y="124" width="190" height="44" rx="6"/><text class="c sm" x="255" y="146">() =&gt; ++sayi</text>
<path class="ln arr hl" d="M134 42 H 310 Q 336 42, 336 68 V 120"/>
<path class="ln arr warm dash" d="M160 146 C 120 146, 110 124, 112 116"/>
<text class="sans sm l" x="414" y="40">1. sayacOlustur() çalıştı, bitti.</text>
<text class="sans sm l" x="414" y="76">2. Dönen fonksiyon hâlâ</text><text class="sans sm l" x="430" y="96">sayi'yı görüyor.</text>
<text class="sans sm l" x="414" y="132">3. sayi'ya dışarıdan</text><text class="sans sm l" x="430" y="152">erişilemez: gizli durum.</text>
</svg>
</div>
</figure>

**Nerede kullanılır?** Gizli (private) durum, fonksiyon fabrikaları, olay dinleyicileri, `debounce`/`memoize` gibi yardımcılar, React hook'ları.

## this

`this` fonksiyonun **tanımlandığı** yere değil **çağrıldığı** şekle göre belirlenir:

| Çağrı | `this` |
|---|---|
| `nesne.metot()` | `nesne` |
| `f()` (düz çağrı) | `undefined` (strict mode) / global nesne |
| `new F()` | yeni oluşturulan nesne |
| `f.call(o)`, `f.apply(o)`, `f.bind(o)` | `o` |
| Arrow function `() => {}` | **kendi `this`'i yok**, dıştaki kapsamınkini kullanır |

```js
const kisi = {
  ad: 'Ayşe',
  merhaba() { return this.ad; },
  gecikmeli() { setTimeout(() => console.log(this.ad), 0); }, // arrow: kisi'nin this'i
};
const f = kisi.merhaba;
f(); // undefined → metot nesneden koparıldı, düz çağrı oldu
```

Angular şablonlarında ve sınıf metotlarında olay dinleyicisi verirken `this` kaybolmasın diye arrow function ya da `bind` kullanılır.

## == ile ===

- `===` **katı eşitlik**: tür ve değer aynı olmalı. Her zaman bunu kullan.
- `==` önce **tür dönüşümü** yapar: `0 == ''` → `true`, `'1' == 1` → `true`, `null == undefined` → `true`.
- Tek makul `==` kullanımı: `x == null` (hem `null` hem `undefined` kontrolü). Bunun yerine `x ?? varsayilan` de kullanılabilir.

**Falsy değerler** (if içinde false sayılır): `false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`. Geri kalan her şey truthy'dir, `[]` ve `{}` dahil.

> **`||` ve `??` farkı:** `adet || 10`, adet `0` olsa bile 10 döner (0 falsy). `adet ?? 10` sadece `null`/`undefined` ise 10 döner. Sayı ve boş metin içeren alanlarda `??` kullan.

## Kendini sına

<details>
<summary>Bu kod ne yazdırır? <code>console.log(typeof null, typeof [], typeof NaN)</code></summary>

`object object number`. `typeof null === 'object'` dilin eski bir hatasıdır. Dizi kontrolü için `Array.isArray`, NaN kontrolü için `Number.isNaN` kullanılır.

</details>

<details>
<summary>Arrow function ile normal function farkları neler?</summary>

Arrow function'ın kendi `this`'i, `arguments`'ı ve `prototype`'ı yoktur; `new` ile çağrılamaz. `this`'i dış kapsamdan aldığı için callback'lerde pratiktir, ama nesne metodu olarak tanımlanırsa `this` nesneyi göstermez.

</details>

<details>
<summary>Prototip zinciri nedir?</summary>

Her nesnenin gizli bir `[[Prototype]]` bağı vardır. Nesnede olmayan bir özellik aranınca prototipine, onun prototipine... `null`'a kadar bakılır. `class` sözdizimi bunun üzerine kurulmuş bir kolaylıktır; `extends` prototip zincirini bağlar.

</details>

<details>
<summary>Event delegation nedir?</summary>

Her çocuk elemana ayrı dinleyici eklemek yerine ortak ebeveyne tek bir dinleyici eklemek. Olaylar yukarı **kabarcıklandığı** (bubbling) için ebeveyn yakalar, `event.target` ile hangi çocuktan geldiğine bakar. Daha az bellek, sonradan eklenen elemanlar da çalışır.

</details>
