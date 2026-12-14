---
title: Change detection, RxJS ve sinyaller
description: Angular ekranı ne zaman günceller? OnPush, signal/computed/effect, Observable ile Promise farkı, Subject türleri ve switchMap ailesi.
order: 3
---

> **Kısaca:** Angular, bir olay olduğunda bileşen ağacını gezip şablon değerlerini kontrol eder (**change detection**). **OnPush** bu kontrolü sadece gerektiğinde yapar. **Signal**'ler, hangi değerin değiştiğini Angular'a doğrudan söyleyen reaktif değerlerdir. **RxJS** ise zaman içinde gelen değer akışlarını (HTTP, olaylar, WebSocket) yönetir.

## Change detection nasıl çalışır?

1. Bir **tetikleyici** olur: tıklama, HTTP cevabı, `setTimeout`. Klasik Angular'da **Zone.js** bu asenkron API'leri sarar ve “bir şey olmuş olabilir” diye haber verir.
2. Angular kökten başlayarak bileşen ağacını gezer, her şablondaki bağlamaları (`{{ }}`, `[prop]`) önceki değerle karşılaştırır.
3. Değişen yerlerde DOM güncellenir.

| Strateji | Bileşen ne zaman kontrol edilir? |
|---|---|
| **Default** | Uygulamadaki **her** tetikleyicide |
| **OnPush** | (1) bir `input`'un **referansı** değişince, (2) bileşenin ya da çocuğunun içinden olay gelince, (3) `async` pipe yeni değer verince, (4) şablonda okunan bir **signal** değişince, (5) elle `markForCheck()` |

> **OnPush tuzağı:** Diziyi yerinde değiştirmek (`liste.push(x)`) referansı değiştirmez; OnPush bileşen bunu görmez. Değişmez (immutable) güncelleme yap: `liste = [...liste, x]`.

Yeni Angular sürümleri, sinyallerle birlikte Zone.js olmadan (**zoneless**) çalışmayı da destekliyor: Angular neyin değiştiğini tahmin etmek yerine sinyallerden öğreniyor.

## Sinyaller (signals)

```ts
sayi = signal(0);                                  // yazılabilir sinyal
cift = computed(() => this.sayi() * 2);            // türetilmiş, salt okunur, önbellekli
constructor() {
  effect(() => console.log('sayi:', this.sayi())); // yan etki: okuduğu sinyal değişince çalışır
}
arttir() { this.sayi.update((n) => n + 1); }       // ya da this.sayi.set(5)
```

- Okumak için **fonksiyon gibi çağır**: `sayi()`. Angular, şablonda hangi sinyallerin okunduğunu kaydeder ve sadece onlar değişince o bileşeni günceller.
- `computed` tembeldir ve sonucu önbelleğe alır; bağımlılığı değişmedikçe yeniden hesaplamaz.
- `effect` DOM dışı yan etkiler içindir (loglama, `localStorage`'a yazma). Bir sinyalden diğerini hesaplamak için `computed` kullan.
- RxJS ile köprü: `toSignal(observable$)` ve `toObservable(sinyal)`.

## RxJS: Observable

Observable, **zaman içinde sıfır, bir ya da çok değer** yayan bir akıştır.

| | Promise | Observable |
|---|---|---|
| Değer sayısı | **bir** | sıfır, bir ya da **çok** |
| Ne zaman başlar | oluşturulduğu anda (**eager**) | biri `subscribe` olunca (**lazy**) |
| İptal | yok | `unsubscribe()` (HTTP isteği de iptal olur) |
| Operatörler | `then` | `map`, `filter`, `debounceTime`, `switchMap`... |

```ts
arama = new FormControl('');
sonuclar$ = this.arama.valueChanges.pipe(
  debounceTime(300),            // yazma bitene kadar 300 ms bekle
  distinctUntilChanged(),       // aynı metni tekrar arama
  filter((q) => (q ?? '').length >= 2),
  switchMap((q) => this.api.ara(q!)), // yeni harf gelince eski isteği iptal et
);
// şablonda: @for (s of sonuclar$ | async; track s.id) { ... }
```

## switchMap ailesi

Her biri bir değeri başka bir Observable'a (genelde HTTP isteğine) çevirir; farkları, **önceki iç istek bitmeden yeni değer gelirse** ne yaptıklarıdır:

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 262" role="img" aria-label="Kaynak a, b ve c değerlerini yayıyor. switchMap sadece c'nin sonucunu verir; mergeMap üçünü de verir; concatMap sırayla a, b, c verir; exhaustMap a meşgulken gelen b'yi yok sayar ve a ile c'yi verir.">
<text class="sm b l" x="0" y="30">kaynak</text><line class="ln arr" x1="110" y1="30" x2="630" y2="30"/>
<circle class="box hl" cx="170" cy="30" r="13"/><text class="c sm" x="170" y="30">a</text>
<circle class="box hl" cx="260" cy="30" r="13"/><text class="c sm" x="260" y="30">b</text>
<circle class="box hl" cx="350" cy="30" r="13"/><text class="c sm" x="350" y="30">c</text>
<text class="sm b l" x="0" y="80">switchMap</text><line class="ln arr" x1="110" y1="80" x2="630" y2="80"/>
<text class="c badt b" x="260" y="80">×</text><text class="c badt b" x="350" y="80">×</text>
<circle class="box ok" cx="500" cy="80" r="13"/><text class="c sm" x="500" y="80">C</text>
<text class="sm l mut sans" x="530" y="66">sadece son</text>
<text class="sm b l" x="0" y="130">mergeMap</text><line class="ln arr" x1="110" y1="130" x2="630" y2="130"/>
<circle class="box ok" cx="320" cy="130" r="13"/><text class="c sm" x="320" y="130">A</text>
<circle class="box ok" cx="410" cy="130" r="13"/><text class="c sm" x="410" y="130">B</text>
<circle class="box ok" cx="500" cy="130" r="13"/><text class="c sm" x="500" y="130">C</text>
<text class="sm l mut sans" x="530" y="116">hepsi, paralel</text>
<text class="sm b l" x="0" y="180">concatMap</text><line class="ln arr" x1="110" y1="180" x2="630" y2="180"/>
<circle class="box ok" cx="320" cy="180" r="13"/><text class="c sm" x="320" y="180">A</text>
<circle class="box ok" cx="470" cy="180" r="13"/><text class="c sm" x="470" y="180">B</text>
<circle class="box ok" cx="612" cy="180" r="13"/><text class="c sm" x="612" y="180">C</text>
<text class="sm l mut sans" x="520" y="166">sırayla</text>
<text class="sm b l" x="0" y="230">exhaustMap</text><line class="ln arr" x1="110" y1="230" x2="630" y2="230"/>
<circle class="box ok" cx="320" cy="230" r="13"/><text class="c sm" x="320" y="230">A</text>
<text class="c badt b" x="260" y="230">×</text>
<circle class="box ok" cx="500" cy="230" r="13"/><text class="c sm" x="500" y="230">C</text>
<text class="sm l mut sans" x="530" y="216">meşgulken yok say</text>
<text class="c sm mut sans" x="370" y="256">zaman →   (her istek 150 birim sürüyor; × = iptal ya da yok sayıldı)</text>
</svg>
</div>
</figure>

| Operatör | Davranış | Ne zaman |
|---|---|---|
| **switchMap** | eskisini **iptal et**, yenisine geç | arama kutusu, rota parametresi değişince veri çekme |
| **mergeMap** | hepsini **paralel** çalıştır | birbirinden bağımsız işler (dosya yükleme) |
| **concatMap** | **sırayla**, biri bitmeden diğerine geçme | sıranın önemli olduğu kayıtlar |
| **exhaustMap** | meşgulken gelenleri **yok say** | “Kaydet”e çift tıklamayı engellemek, giriş butonu |

## Subject türleri

Subject hem Observable hem gözlemcidir: dışarıdan `next()` ile değer basılabilir.

| Tür | Yeni abone ne alır? | Tipik kullanım |
|---|---|---|
| `Subject` | sadece **bundan sonraki** değerleri | olay yayını |
| `BehaviorSubject` | **son değeri** hemen (başlangıç değeri zorunlu) | servisteki durum: aktif kullanıcı, seçili il |
| `ReplaySubject(n)` | son **n** değeri | geç gelen aboneye geçmişi göster |
| `AsyncSubject` | sadece tamamlanınca **son** değeri | nadir |

**Cold / hot:** Cold Observable her aboneye işi baştan yapar (her `subscribe` = yeni HTTP isteği). Hot Observable abonelerden bağımsız yayın yapar (fare hareketleri, Subject). Aynı HTTP sonucunu paylaşmak için `shareReplay(1)`.

## Abonelikleri bitirmek

Biten bir bileşenin aboneliği açık kalırsa **bellek sızıntısı** olur ve callback'ler çalışmaya devam eder.

- Şablonda **`async` pipe**: abone olur ve bileşenle birlikte otomatik bitirir. En temiz yol.
- **`takeUntilDestroyed()`** (bileşen bağlamında): `obs$.pipe(takeUntilDestroyed()).subscribe(...)`.
- **`toSignal()`**: Observable'ı sinyale çevirir, aboneliği Angular yönetir.
- HTTP istekleri tek değer verip tamamlandığı için genelde sızıntı yapmaz; `interval`, `valueChanges`, router olayları gibi **bitmeyen** akışlar yapar.

## Kendini sına

<details>
<summary>OnPush kullanılan bir bileşende veri değişti ama ekran güncellenmedi. Neden olabilir?</summary>

Büyük ihtimalle nesne ya da dizi **yerinde** değiştirildi (`push`, `obj.alan = x`); referans aynı kaldığı için OnPush değişikliği görmedi. Çözüm: değişmez güncelleme, signal kullanmak ya da `async` pipe. Son çare `ChangeDetectorRef.markForCheck()`.

</details>

<details>
<summary>Signal mı, RxJS mi?</summary>

**Durum** (şu anki değer: seçili kayıt, filtreler, sayaç) için signal: basit, senkron, şablonla doğrudan çalışır. **Zaman içindeki olaylar ve asenkron akışlar** (debounce, iptal edilebilir HTTP, WebSocket, birden çok kaynağı birleştirme) için RxJS. İkisi `toSignal` / `toObservable` ile birlikte kullanılır.

</details>

<details>
<summary>Arama kutusunda neden mergeMap değil switchMap?</summary>

Kullanıcı “ank” yazıp sonra “ankara” yazdığında iki istek gider. Eski isteğin cevabı daha geç gelirse mergeMap eski sonucu en son gösterebilir (yarış durumu). switchMap yeni değer gelince eski isteği iptal eder; ekranda hep son aramanın sonucu olur.

</details>
