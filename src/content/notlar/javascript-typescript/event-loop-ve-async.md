---
title: Event loop, Promise ve async/await
description: Tek iş parçacıklı JavaScript aynı anda nasıl çok iş yapıyor? Microtask ve macrotask sırası, Promise yardımcıları.
order: 2
---

> **Kısaca:** JavaScript **tek iş parçacığında** çalışır ama beklemeli işleri (zamanlayıcı, ağ, dosya) tarayıcıya ya da Node'a devreder. İş bitince callback bir **kuyruğa** girer. **Event loop**, call stack boşalınca önce **bütün microtask'ları** (Promise), sonra **bir macrotask'ı** (setTimeout, olay) çalıştırır.

## Parçalar

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 262" role="img" aria-label="Call stack, Web API'leri, microtask kuyruğu ve task kuyruğu. Stack boşalınca event loop önce bütün microtask'ları, sonra bir task'ı stack'e alır.">
<text class="c sans b sm" x="75" y="14">Call stack</text>
<path class="ln" d="M0 30 V250 H150 V30"/>
<rect class="box" x="8" y="206" width="134" height="36" rx="4"/><text class="c sm" x="75" y="224">main()</text>
<rect class="box hl" x="8" y="166" width="134" height="36" rx="4"/><text class="c sm" x="75" y="184">console.log()</text>
<rect class="box" x="220" y="30" width="400" height="80" rx="8"/>
<text class="sans b sm" x="234" y="50">Web API'leri (tarayıcı) / libuv (Node)</text>
<rect class="box" x="234" y="64" width="110" height="32" rx="16"/><text class="c sm" x="289" y="80">setTimeout</text>
<rect class="box" x="354" y="64" width="80" height="32" rx="16"/><text class="c sm" x="394" y="80">fetch</text>
<rect class="box" x="444" y="64" width="120" height="32" rx="16"/><text class="c sm" x="504" y="80">DOM olayı</text>
<rect class="box hl" x="220" y="138" width="400" height="46" rx="8"/>
<text class="sans b sm" x="234" y="154">Microtask kuyruğu (öncelikli)</text>
<text class="sm mut" x="234" y="173">Promise.then · await sonrası · queueMicrotask</text>
<rect class="box warm" x="220" y="204" width="400" height="46" rx="8"/>
<text class="sans b sm" x="234" y="220">Task kuyruğu (macrotask)</text>
<text class="sm mut" x="234" y="239">setTimeout · setInterval · I/O · tıklama</text>
<line class="ln arr" x1="150" y1="60" x2="216" y2="60"/><text class="c sm mut sans" x="183" y="48">devret</text>
<line class="ln arr warm" x1="600" y1="110" x2="600" y2="200"/><text class="r sm mut sans" x="594" y="128">bitince</text>
<line class="ln arr hl" x1="220" y1="161" x2="154" y2="161"/><text class="c sm acc sans" x="186" y="150">1. hepsi</text>
<line class="ln arr warm" x1="220" y1="227" x2="154" y2="227"/><text class="c sm wrm sans" x="186" y="216">2. bir tane</text>
</svg>
</div>
<figcaption>Döngünün bir turu: stack boşalır → microtask'ların hepsi → bir task → (tarayıcıda) ekran çizimi → tekrar.</figcaption>
</figure>

1. **Call stack:** Şu an çalışan fonksiyonlar. Uzun süren senkron bir kod stack'i doldurursa sayfa **donar**.
2. **Web API'leri / libuv:** `setTimeout`, `fetch`, dosya okuma gibi işler burada beklenir; JavaScript iş parçacığı serbest kalır.
3. **Microtask kuyruğu:** Promise callback'leri. Her task'tan sonra **tamamen boşaltılır**.
4. **Task (macrotask) kuyruğu:** Zamanlayıcılar ve olaylar. Her turda **bir tane** alınır.

## Klasik soru: hangi sırayla yazar?

```js
console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
queueMicrotask(() => console.log('4'));
console.log('5');
```

**Cevap: 1, 5, 3, 4, 2.** Önce senkron kod (1, 5). Stack boşalınca microtask'lar sırayla (3, 4). En son task kuyruğundaki zamanlayıcı (2). `setTimeout(fn, 0)` “hemen” değil, “**en erken** bir sonraki task'ta” demektir.

## Promise

Promise, **gelecekte** oluşacak bir değeri temsil eder. Üç durumu vardır: **pending** (bekliyor), **fulfilled** (başarılı), **rejected** (hata). Bir kez sonuçlanınca durumu değişmez.

```ts
function bekle(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

fetch('/api/kullanici')
  .then((r) => r.json())          // her then yeni bir Promise döner: zincir
  .then((k) => console.log(k.ad))
  .catch((e) => console.error(e)) // zincirdeki herhangi bir hata buraya
  .finally(() => console.log('bitti'));
```

## async / await

Promise'lerin senkron kod gibi okunan yazımıdır. `async` fonksiyon her zaman Promise döner; `await` Promise sonuçlanana kadar **o fonksiyonu** bekletir (iş parçacığını değil):

```ts
async function kullaniciGetir(id: number) {
  try {
    const r = await fetch(`/api/kullanicilar/${id}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`); // fetch 404'te reject etmez!
    return await r.json();
  } catch (e) {
    console.error(e);
    throw e;
  }
}
```

> **Tuzak: gereksiz sıralı bekleme.** Birbirinden bağımsız iki istek art arda `await` edilirse süreler toplanır. Paralel başlat, birlikte bekle:

```ts
// Yavaş: 2 + 3 = 5 saniye
const a = await istekA(); const b = await istekB();
// Hızlı: max(2, 3) = 3 saniye
const [a2, b2] = await Promise.all([istekA(), istekB()]);
```

## Promise yardımcıları

| Fonksiyon | Ne zaman biter | Biri hata verirse |
|---|---|---|
| `Promise.all` | hepsi başarılı olunca | **hemen reject** |
| `Promise.allSettled` | hepsi sonuçlanınca | hata vermez; her birinin durumunu döner |
| `Promise.race` | **ilk sonuçlanan** (başarı ya da hata) | ilk sonuçlanan hataysa reject |
| `Promise.any` | **ilk başarılı** olan | hepsi hata verirse reject |

`race` ile zaman aşımı: `Promise.race([istek(), bekle(5000).then(() => { throw new Error('zaman aşımı'); })])`.

## Kendini sına

<details>
<summary>async fonksiyon içinde <code>forEach</code> ile await kullanırsan ne olur?</summary>

`forEach` callback'in döndürdüğü Promise'i beklemez; bütün işler aynı anda başlar ve `forEach` hemen biter. Sıralı çalıştırmak için `for...of` + `await`, paralel çalıştırmak için `Promise.all(dizi.map(async ...))` kullanılır.

</details>

<details>
<summary>Uzun süren bir hesaplama sayfayı donduruyor. Ne yaparsın?</summary>

Event loop tek iş parçacığında döner; senkron hesap bitene kadar tıklama ve çizim bekler. Çözümler: hesabı **Web Worker**'a (Node'da `worker_threads`) taşımak, işi küçük parçalara bölüp aralara `setTimeout`/`scheduler.yield()` koymak, algoritmayı hızlandırmak.

</details>

<details>
<summary>Yakalanmayan bir Promise hatası ne olur?</summary>

Tarayıcıda `unhandledrejection` olayı tetiklenir ve konsola hata düşer. Node.js'te (15+) varsayılan olarak süreç **çöker**. Her Promise zincirinin sonunda `catch` ya da `try/await` olmalı.

</details>

<details>
<summary>Callback, Promise ve async/await arasındaki evrim neden oldu?</summary>

İç içe callback'ler “callback cehennemi” yaratıyordu ve hata yönetimi her seviyede ayrı yazılıyordu. Promise zincirleme ve tek `catch` getirdi. async/await aynı Promise'leri senkron kod gibi okunur hale getirdi ve `try/catch` kullanmayı mümkün kıldı.

</details>
