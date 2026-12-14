# nots.temurtas.net

Teknik mülakat hazırlığı için ders notları. Astro ile derlenir, `main` dalına her push'ta GitHub Actions
ile GitHub Pages'e yayınlanır. Özel alan adı `nots.temurtas.net` (Namecheap'te CNAME `nots` → `temurtas17.github.io`).
Site yalnızca Türkçe; açık/koyu tema destekli.

## Yapı

```
src/data/konular.ts                 konu listesi ve sırası
src/content/notlar/<konu>/<not>.md  notlar (klasör adı = konu slug'ı)
src/pages/index.astro               ana sayfa: konu kartları
src/pages/[konu]/index.astro        konu sayfası: not listesi
src/pages/[konu]/[not].astro        not sayfası: içindekiler, yan menü, “Okudum” düğmesi
src/styles/global.css               tema renkleri, metin ve diyagram stilleri
```

Adresler: `/<konu>/` ve `/<konu>/<not>/`.

## Yeni not eklemek

1. `src/content/notlar/<konu>/<not-adi>.md` oluştur:

   ```md
   ---
   title: Notun başlığı
   description: Bir iki cümlelik özet (listelerde ve arama motorlarında görünür).
   order: 4          # konu içindeki sıra
   ---

   > **Kısaca:** ...

   ## Başlık
   ...

   ## Kendini sına

   <details>
   <summary>Soru?</summary>

   Cevap (markdown yazılabilir; summary'den sonra boş satır gerekli).

   </details>
   ```

   Başlık ya da açıklamada `: ` geçiyorsa değeri çift tırnağa al.
2. Yeni bir **konu** için `src/data/konular.ts`'e satır ekle ve aynı adla klasör aç.
3. Yayına almadan gizlemek için `draft: true`.

## Diyagramlar

Diyagramlar markdown içine gömülü SVG'dir; renkleri CSS sınıflarından aldığı için açık ve koyu temaya kendiliğinden uyar.
**SVG bloğunun içinde boş satır olmamalı** (markdown HTML bloğunu orada keser).

```html
<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 120" role="img" aria-label="Diyagramın metin açıklaması">
<rect class="box hl" x="0" y="20" width="120" height="40" rx="6"/><text class="c" x="60" y="40">Kutu</text>
<line class="ln arr" x1="120" y1="40" x2="197" y2="40"/>
</svg>
</div>
<figcaption>Alt yazı</figcaption>
</figure>
```

| Sınıf | Ne yapar |
|---|---|
| `box` + `hl` / `warm` / `ok` / `bad` / `ghost` | kutu (vurgu, uyarı, doğru, yanlış, kesikli) |
| `ln` + `hl` / `warm` / `ok` / `bad` / `dash` | çizgi |
| `arr` (+ `hl`, `warm`) | çizginin ucuna ok |
| `c` / `l` / `r` | metni ortala / sola / sağa hizala (dikeyde ortalı) |
| `sm`, `lg`, `b`, `mut`, `acc`, `wrm`, `okt`, `badt`, `sans` | metin boyu, kalınlık, renk, yazı tipi |
| `dot`, `grid` | nokta, ızgara çizgisi |
| `s s1`…`s6`, `f s1`…`s6` | grafik serisi çizgisi / noktası (doğrulanmış palet) |

Varsayılan SVG en az 30rem genişliğinde çizilir; dar ekranda kutu yatay kayar. Küçük diyagramlarda `<figure class="dg narrow">`.

## Yerelde çalıştırma

Node 22.23.4+ gerekir.

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # astro check + derleme → dist/
```

## Yayın

`main`'e push → `.github/workflows/deploy.yml` derler ve Pages'e yayınlar. Pages ayarı: **Source: GitHub Actions**,
özel alan adı `nots.temurtas.net`, **Enforce HTTPS** açık.

Okunan notlar (“Okudum” düğmesi) sadece ziyaretçinin tarayıcısında, `localStorage`'da tutulur.
