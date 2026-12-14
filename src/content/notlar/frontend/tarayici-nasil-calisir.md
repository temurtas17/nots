---
title: Tarayıcı sayfayı nasıl çizer?
description: DOM, CSSOM, render ağacı, layout ve paint; reflow ile repaint farkı, script yükleme, Core Web Vitals ve tarayıcıda veri saklama.
order: 1
---

> **Kısaca:** Tarayıcı HTML'den **DOM**'u, CSS'ten **CSSOM**'u kurar; ikisini birleştirip **render ağacını** çıkarır, her şeyin yerini hesaplar (**layout**), pikselleri boyar (**paint**) ve katmanları birleştirir (**composite**). Boyut/konum değiştiren her şey bu zinciri baştan tetikleyebilir; performansın sırrı bunu az tetiklemektir.

## Kritik render yolu

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 150" role="img" aria-label="HTML'den DOM, CSS'ten CSSOM oluşur. İkisi render ağacında birleşir; ardından layout, paint ve composite gelir.">
<rect class="box" x="0" y="20" width="70" height="36" rx="6"/><text class="c sm" x="35" y="38">HTML</text>
<rect class="box" x="0" y="96" width="70" height="36" rx="6"/><text class="c sm" x="35" y="114">CSS</text>
<rect class="box hl" x="100" y="20" width="76" height="36" rx="6"/><text class="c sm" x="138" y="38">DOM</text>
<rect class="box hl" x="100" y="96" width="76" height="36" rx="6"/><text class="c sm" x="138" y="114">CSSOM</text>
<rect class="box hl" x="214" y="58" width="104" height="36" rx="6"/><text class="c sm" x="266" y="76">Render ağacı</text>
<rect class="box warm" x="352" y="58" width="80" height="36" rx="6"/><text class="c sm" x="392" y="76">Layout</text>
<rect class="box warm" x="464" y="58" width="72" height="36" rx="6"/><text class="c sm" x="500" y="76">Paint</text>
<rect class="box ok" x="564" y="58" width="76" height="36" rx="6"/><text class="c sm" x="602" y="76">Composite</text>
<line class="ln arr" x1="70" y1="38" x2="97" y2="38"/><line class="ln arr" x1="70" y1="114" x2="97" y2="114"/>
<line class="ln arr" x1="176" y1="38" x2="211" y2="66"/><line class="ln arr" x1="176" y1="114" x2="211" y2="86"/>
<line class="ln arr" x1="318" y1="76" x2="349" y2="76"/><line class="ln arr" x1="432" y1="76" x2="461" y2="76"/><line class="ln arr" x1="536" y1="76" x2="561" y2="76"/>
<text class="c sm mut sans" x="392" y="112">konum, boyut</text><text class="c sm mut sans" x="500" y="112">renk, piksel</text><text class="c sm mut sans" x="602" y="112">katmanlar</text>
<text class="c sm mut sans" x="266" y="112">görünenler</text>
</svg>
</div>
<figcaption>display: none olan elemanlar render ağacına girmez; visibility: hidden olanlar girer (yer kaplar).</figcaption>
</figure>

1. **DOM:** HTML ayrıştırılıp düğüm ağacına çevrilir. JavaScript bu ağaca `document` üzerinden erişir.
2. **CSSOM:** Bütün stiller (dosya, `<style>`, satır içi) bir ağaca çevrilir. CSS **render'ı engeller**: CSSOM hazır olmadan sayfa çizilmez.
3. **Render ağacı:** Görünecek düğümler ve hesaplanmış stilleri.
4. **Layout (reflow):** Her kutunun konumu ve boyutu hesaplanır.
5. **Paint:** Metin, renk, gölge, kenarlık piksele dönüşür.
6. **Composite:** Ayrı katmanlar (ör. `transform` uygulanmış elemanlar) GPU'da üst üste konur.

## Reflow ve repaint

| Değişiklik | Tetikler | Maliyet |
|---|---|---|
| `width`, `height`, `margin`, `top`, yazı boyutu, eleman ekleme | layout + paint + composite | **en pahalı** |
| `color`, `background`, `box-shadow` | paint + composite | orta |
| `transform`, `opacity` | sadece composite | **en ucuz** |

- Animasyonlarda `left/top` yerine `transform: translate()`, `display` yerine `opacity` kullan.
- **Layout thrashing:** Döngüde bir yandan stil yazıp bir yandan `offsetHeight` gibi ölçüm okumak, tarayıcıyı her seferinde layout'u yeniden hesaplamaya zorlar. Önce hepsini oku, sonra hepsini yaz.

## Script yükleme: async ve defer

`<script>` normalde HTML ayrıştırmayı **durdurur**: indirilip çalıştırılana kadar sayfa beklenir.

| | İndirme | Çalışma | Sıra |
|---|---|---|---|
| `<script>` | ayrıştırmayı durdurur | hemen | sırayla |
| `<script async>` | paralel | **indirilince hemen** (ayrıştırmayı keser) | garanti yok |
| `<script defer>` | paralel | **HTML bitince**, `DOMContentLoaded`'dan önce | sırayla |
| `<script type="module">` | paralel | defer gibi | sırayla |

Analitik gibi bağımsız scriptler için `async`, sayfanın kendi kodu için `defer` (ya da `module`).

## Performans: Core Web Vitals

Google'ın kullanıcı deneyimi ölçütleri:

- **LCP** (Largest Contentful Paint): En büyük içerik ne zaman göründü? Hedef **≤ 2,5 sn**. İyileştirme: görselleri sıkıştır, kritik kaynakları önceden yükle, sunucuyu hızlandır.
- **INP** (Interaction to Next Paint): Tıklamaya ne kadar hızlı tepki verildi? Hedef **≤ 200 ms**. İyileştirme: uzun JavaScript görevlerini böl, ana iş parçacığını meşgul etme.
- **CLS** (Cumulative Layout Shift): Sayfa yüklenirken içerik ne kadar kaydı? Hedef **≤ 0,1**. İyileştirme: görsellere `width`/`height` ver, reklam ve gömülü içeriğe yer ayır.

Diğer genel teknikler: **lazy loading** (`loading="lazy"`, Angular'da `@defer` ve lazy route), **kod bölme** (code splitting), önbellek başlıkları, CDN, görselleri modern formatta (WebP/AVIF) sunmak, büyük listelerde **sanal kaydırma** (virtual scroll).

## Tarayıcıda veri saklama

| | Cookie | `localStorage` | `sessionStorage` | IndexedDB |
|---|---|---|---|---|
| Boyut | ~4 KB | ~5–10 MB | ~5–10 MB | büyük |
| Ömür | süre ayarına göre | silinene kadar | **sekme kapanınca** gider | silinene kadar |
| Sunucuya gider mi | **her istekte otomatik** | hayır | hayır | hayır |
| JS erişimi | `HttpOnly` ise **yok** | var | var | var (asenkron) |
| Tipik kullanım | oturum kimliği | tema, tercih | form taslağı | çevrimdışı veri |

> **Güvenlik:** Token'ı `localStorage`'a koymak XSS'e karşı savunmasızdır (her script okuyabilir). Oturum için `HttpOnly; Secure; SameSite` cookie daha güvenlidir. Bkz. [kimlik doğrulama](/backend/kimlik-dogrulama-ve-guvenlik/).

## Kendini sına

<details>
<summary>display: none ile visibility: hidden farkı?</summary>

`display: none` elemanı render ağacından çıkarır: yer kaplamaz, değiştirilmesi layout tetikler. `visibility: hidden` görünmez yapar ama yerini korur; ekran okuyucular ikisini de okumaz. `opacity: 0` ise görünmez ama yer kaplar ve tıklanabilir kalır.

</details>

<details>
<summary>Sayfa ilk açılışta geç görünüyor. Nereden başlarsın?</summary>

Önce ölç: Lighthouse / DevTools Performance ve Network sekmesi. Sonra tipik şüpheliler: büyük JavaScript paketi (kod bölme, lazy route), render'ı engelleyen CSS/script (`defer`), sıkıştırılmamış görseller, önbelleksiz kaynaklar, yavaş API (sunucu süresi, TTFB). Tahmin değil, ölçümle ilerlemek önemli.

</details>

<details>
<summary>Event bubbling ve capturing nedir?</summary>

Bir olay önce kökten hedefe doğru iner (capturing), hedefte tetiklenir, sonra hedeften köke doğru kabarcıklanır (bubbling). `addEventListener`'ın varsayılanı bubbling aşamasıdır. `event.stopPropagation()` yayılmayı durdurur; `event.preventDefault()` ise varsayılan davranışı (link açılması, form gönderimi) engeller.

</details>
