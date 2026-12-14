---
title: Arama ve sıralama
description: İkili arama, O(n²) ve O(n log n) sıralamalar, merge sort ile quick sort farkı ve kararlılık.
order: 7
---

> **Kısaca:** Sırasız veride arama **O(n)**, sıralı veride **ikili arama O(log n)**. Basit sıralamalar (bubble, selection, insertion) **O(n²)**; pratikte kullanılanlar (merge, quick, heap sort, TimSort) **O(n log n)**. Karşılaştırmaya dayalı bir sıralama O(n log n)'den hızlı olamaz.

## İkili arama (binary search)

Sadece **sıralı** dizide çalışır. Ortadaki elemana bak; aradığın küçükse sol yarıda, büyükse sağ yarıda devam et. Kod [Big-O notunda](/veri-yapilari-ve-algoritmalar/big-o/). Dikkat edilecekler:

- **Döngü koşulu** `lo <= hi`, ortanın hesabı `lo + ((hi - lo) >> 1)` (çok büyük sayılarda taşmayı önler).
- **Sınırlar:** her adımda `mid + 1` / `mid - 1` ile ilerle, yoksa sonsuz döngü olur.
- Sadece “var mı” için değil, **“koşulu sağlayan ilk değer”** için de kullanılır: ilk `true` döndüğü yer, bir sayının karekökü, “en az kaç kapasiteyle biter?” gibi sorular.

## Sıralama algoritmaları

| Algoritma | En iyi | Ortalama | En kötü | Ek alan | Kararlı mı? |
|---|---|---|---|---|---|
| Bubble sort | O(n) | O(n²) | O(n²) | O(1) | evet |
| Selection sort | O(n²) | O(n²) | O(n²) | O(1) | hayır |
| Insertion sort | O(n) | O(n²) | O(n²) | O(1) | evet |
| **Merge sort** | O(n log n) | O(n log n) | O(n log n) | O(n) | **evet** |
| **Quick sort** | O(n log n) | O(n log n) | **O(n²)** | O(log n) | hayır |
| Heap sort | O(n log n) | O(n log n) | O(n log n) | O(1) | hayır |
| Counting sort | O(n + k) | O(n + k) | O(n + k) | O(k) | evet |

- **Insertion sort** neredeyse sıralı ve küçük dizilerde çok hızlıdır; bu yüzden gerçek kütüphaneler küçük parçalarda onu kullanır.
- **Counting / radix sort** karşılaştırma yapmaz; değerler küçük bir aralıktaysa (ör. 0–100 yaşlar) O(n)'e iner.

## Merge sort: böl ve birleştir

Diziyi tek elemana kadar ikiye böl, sonra sıralı parçaları birleştirerek yukarı çık:

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 280" role="img" aria-label="Merge sort: 6 3 8 1 5 2 7 4 dizisi önce ikişerli gruplara bölünüyor, sonra sıralı olarak birleştirilip 1 2 3 4 5 6 7 8 oluyor.">
<line class="ln arr warm" x1="40" y1="30" x2="40" y2="118"/><text class="c sm wrm sans" x="40" y="14">böl</text>
<line class="ln arr hl" x1="40" y1="164" x2="40" y2="262"/><text class="c sm acc sans" x="80" y="214">birleştir</text>
<g><rect class="box" x="192" y="10" width="32" height="28"/><rect class="box" x="224" y="10" width="32" height="28"/><rect class="box" x="256" y="10" width="32" height="28"/><rect class="box" x="288" y="10" width="32" height="28"/><rect class="box" x="320" y="10" width="32" height="28"/><rect class="box" x="352" y="10" width="32" height="28"/><rect class="box" x="384" y="10" width="32" height="28"/><rect class="box" x="416" y="10" width="32" height="28"/></g>
<text class="c" x="208" y="24">6</text><text class="c" x="240" y="24">3</text><text class="c" x="272" y="24">8</text><text class="c" x="304" y="24">1</text><text class="c" x="336" y="24">5</text><text class="c" x="368" y="24">2</text><text class="c" x="400" y="24">7</text><text class="c" x="432" y="24">4</text>
<g><rect class="box" x="172" y="54" width="32" height="28"/><rect class="box" x="204" y="54" width="32" height="28"/><rect class="box" x="236" y="54" width="32" height="28"/><rect class="box" x="268" y="54" width="32" height="28"/><rect class="box" x="340" y="54" width="32" height="28"/><rect class="box" x="372" y="54" width="32" height="28"/><rect class="box" x="404" y="54" width="32" height="28"/><rect class="box" x="436" y="54" width="32" height="28"/></g>
<text class="c" x="188" y="68">6</text><text class="c" x="220" y="68">3</text><text class="c" x="252" y="68">8</text><text class="c" x="284" y="68">1</text><text class="c" x="356" y="68">5</text><text class="c" x="388" y="68">2</text><text class="c" x="420" y="68">7</text><text class="c" x="452" y="68">4</text>
<g><rect class="box" x="144" y="98" width="32" height="28"/><rect class="box" x="176" y="98" width="32" height="28"/><rect class="box" x="240" y="98" width="32" height="28"/><rect class="box" x="272" y="98" width="32" height="28"/><rect class="box" x="336" y="98" width="32" height="28"/><rect class="box" x="368" y="98" width="32" height="28"/><rect class="box" x="432" y="98" width="32" height="28"/><rect class="box" x="464" y="98" width="32" height="28"/></g>
<text class="c" x="160" y="112">6</text><text class="c" x="192" y="112">3</text><text class="c" x="256" y="112">8</text><text class="c" x="288" y="112">1</text><text class="c" x="352" y="112">5</text><text class="c" x="384" y="112">2</text><text class="c" x="448" y="112">7</text><text class="c" x="480" y="112">4</text>
<g><rect class="box hl" x="144" y="152" width="32" height="28"/><rect class="box hl" x="176" y="152" width="32" height="28"/><rect class="box hl" x="240" y="152" width="32" height="28"/><rect class="box hl" x="272" y="152" width="32" height="28"/><rect class="box hl" x="336" y="152" width="32" height="28"/><rect class="box hl" x="368" y="152" width="32" height="28"/><rect class="box hl" x="432" y="152" width="32" height="28"/><rect class="box hl" x="464" y="152" width="32" height="28"/></g>
<text class="c" x="160" y="166">3</text><text class="c" x="192" y="166">6</text><text class="c" x="256" y="166">1</text><text class="c" x="288" y="166">8</text><text class="c" x="352" y="166">2</text><text class="c" x="384" y="166">5</text><text class="c" x="448" y="166">4</text><text class="c" x="480" y="166">7</text>
<g><rect class="box hl" x="172" y="196" width="32" height="28"/><rect class="box hl" x="204" y="196" width="32" height="28"/><rect class="box hl" x="236" y="196" width="32" height="28"/><rect class="box hl" x="268" y="196" width="32" height="28"/><rect class="box hl" x="340" y="196" width="32" height="28"/><rect class="box hl" x="372" y="196" width="32" height="28"/><rect class="box hl" x="404" y="196" width="32" height="28"/><rect class="box hl" x="436" y="196" width="32" height="28"/></g>
<text class="c" x="188" y="210">1</text><text class="c" x="220" y="210">3</text><text class="c" x="252" y="210">6</text><text class="c" x="284" y="210">8</text><text class="c" x="356" y="210">2</text><text class="c" x="388" y="210">4</text><text class="c" x="420" y="210">5</text><text class="c" x="452" y="210">7</text>
<g><rect class="box ok" x="192" y="240" width="32" height="28"/><rect class="box ok" x="224" y="240" width="32" height="28"/><rect class="box ok" x="256" y="240" width="32" height="28"/><rect class="box ok" x="288" y="240" width="32" height="28"/><rect class="box ok" x="320" y="240" width="32" height="28"/><rect class="box ok" x="352" y="240" width="32" height="28"/><rect class="box ok" x="384" y="240" width="32" height="28"/><rect class="box ok" x="416" y="240" width="32" height="28"/></g>
<text class="c b" x="208" y="254">1</text><text class="c b" x="240" y="254">2</text><text class="c b" x="272" y="254">3</text><text class="c b" x="304" y="254">4</text><text class="c b" x="336" y="254">5</text><text class="c b" x="368" y="254">6</text><text class="c b" x="400" y="254">7</text><text class="c b" x="432" y="254">8</text>
<text class="sm mut l sans" x="520" y="112">log n seviye</text>
<text class="sm mut l sans" x="520" y="210">her seviyede</text>
<text class="sm mut l sans" x="520" y="228">n karşılaştırma</text>
</svg>
</div>
<figcaption>log n seviye × her seviyede n iş = O(n log n). Birleştirme için ek bir dizi gerekir: O(n) alan.</figcaption>
</figure>

```ts
function mergeSort(a: number[]): number[] {
  if (a.length <= 1) return a;
  const orta = a.length >> 1;
  const sol = mergeSort(a.slice(0, orta));
  const sag = mergeSort(a.slice(orta));
  // iki sıralı diziyi birleştir
  const sonuc: number[] = [];
  let i = 0, j = 0;
  while (i < sol.length && j < sag.length) sonuc.push(sol[i] <= sag[j] ? sol[i++] : sag[j++]);
  return sonuc.concat(sol.slice(i), sag.slice(j));
}
```

## Quick sort: pivot etrafında ayır

Bir **pivot** seç; küçükleri sola, büyükleri sağa at; iki tarafı aynı şekilde sırala. Yerinde (in-place) çalışır, ek dizi gerekmez ve pratikte çok hızlıdır.

**Zayıf noktası:** Pivot hep en küçük ya da en büyük çıkarsa (ör. zaten sıralı dizide hep ilk elemanı seçmek) bölmeler dengesiz olur: **O(n²)**. Çözüm: rastgele pivot ya da “üçün ortancası”.

| | Merge sort | Quick sort |
|---|---|---|
| En kötü durum | O(n log n) garanti | O(n²) (nadir) |
| Ek bellek | O(n) | O(log n) |
| Kararlı | evet | hayır |
| Nerede iyi | bağlı listeler, dış sıralama (büyük dosyalar) | bellekteki diziler |

## Kararlılık (stability) neden önemli?

**Kararlı** sıralama, eşit anahtarlı elemanların **önceki sırasını korur**. Örnek: Kullanıcıları önce isme, sonra şehre göre sıralıyorsun. Kararlı sıralamada aynı şehirdekiler isim sırasında kalır. JavaScript'in `Array.prototype.sort`'u 2019'dan beri (ES2019) kararlı olmak zorundadır; V8 **TimSort** (merge + insertion karışımı) kullanır.

> **JavaScript tuzağı:** `sort()` varsayılan olarak elemanları **metin** olarak karşılaştırır. `[10, 9, 1].sort()` → `[1, 10, 9]`. Sayılar için her zaman karşılaştırıcı ver: `a.sort((x, y) => x - y)`. Ayrıca `sort` diziyi **yerinde değiştirir**; kopyasını istiyorsan `toSorted()` kullan.

## Kendini sına

<details>
<summary>Neden karşılaştırmalı sıralama O(n log n)'den hızlı olamaz?</summary>

n elemanın n! farklı sırası var. Her karşılaştırma olasılıkları en iyi ihtimalle ikiye böler; doğru sırayı bulmak için en az log₂(n!) ≈ n log n karşılaştırma gerekir.

</details>

<details>
<summary>Neredeyse sıralı bir dizi için hangi algoritmayı seçersin?</summary>

Insertion sort: her eleman yerine birkaç adımda oturur, O(n)'e yakın çalışır. TimSort da bu durumu “run”lar (zaten sıralı parçalar) bularak hızlandırır.

</details>

<details>
<summary>Dizideki k'ıncı en büyük elemanı nasıl bulursun?</summary>

Üç seçenek: (1) Sırala, k'ıncıyı al: O(n log n). (2) k boyutlu min-heap: O(n log k). (3) Quickselect (quick sort'un tek tarafa inen hali): ortalama O(n), en kötü O(n²).

</details>
