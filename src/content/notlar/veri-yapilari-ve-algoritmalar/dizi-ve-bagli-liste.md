---
title: Dizi ve bağlı liste
description: Verinin bellekte yan yana mı, birbirine işaret ederek mi durduğu; erişim ve ekleme maliyetlerini bu belirler.
order: 2
---

> **Kısaca:** **Dizi** (array) elemanları bellekte yan yana tutar: indeksle erişim O(1), ortaya ekleme O(n). **Bağlı liste** (linked list) her elemanı bir sonrakine bağlar: elinde düğüm varsa ekleme/silme O(1), ama i'nci elemana ulaşmak O(n).

## Bellekte nasıl dururlar?

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 240" role="img" aria-label="Dizi: altı eleman bellekte yan yana. Bağlı liste: dört düğüm, her biri bir sonrakini gösteriyor, sonuncusu null.">
<text class="sans b sm" x="0" y="10">Dizi: elemanlar bellekte yan yana</text>
<text class="c sm mut" x="35" y="34">[0]</text><text class="c sm mut" x="105" y="34">[1]</text><text class="c sm mut" x="175" y="34">[2]</text><text class="c sm mut" x="245" y="34">[3]</text><text class="c sm mut" x="315" y="34">[4]</text><text class="c sm mut" x="385" y="34">[5]</text>
<rect class="box" x="0" y="46" width="70" height="44"/><rect class="box" x="70" y="46" width="70" height="44"/><rect class="box" x="140" y="46" width="70" height="44"/><rect class="box hl" x="210" y="46" width="70" height="44"/><rect class="box" x="280" y="46" width="70" height="44"/><rect class="box" x="350" y="46" width="70" height="44"/>
<text class="c lg" x="35" y="68">7</text><text class="c lg" x="105" y="68">3</text><text class="c lg" x="175" y="68">9</text><text class="c lg b" x="245" y="68">2</text><text class="c lg" x="315" y="68">5</text><text class="c lg" x="385" y="68">8</text>
<text class="c sm mut" x="35" y="104">1000</text><text class="c sm mut" x="105" y="104">1004</text><text class="c sm mut" x="175" y="104">1008</text><text class="c sm mut" x="245" y="104">1012</text><text class="c sm mut" x="315" y="104">1016</text><text class="c sm mut" x="385" y="104">1020</text>
<text class="sm l" x="440" y="58">a[3] tek adımda bulunur:</text>
<text class="sm l acc" x="440" y="78">1000 + 3 × 4 = 1012</text>
<text class="sans b sm" x="0" y="146">Bağlı liste: her düğüm bir sonrakini gösterir</text>
<rect class="box" x="0" y="166" width="46" height="44"/><rect class="box" x="46" y="166" width="28" height="44"/><circle class="dot" cx="60" cy="188" r="3.5"/>
<rect class="box" x="110" y="166" width="46" height="44"/><rect class="box" x="156" y="166" width="28" height="44"/><circle class="dot" cx="170" cy="188" r="3.5"/>
<rect class="box" x="220" y="166" width="46" height="44"/><rect class="box" x="266" y="166" width="28" height="44"/><circle class="dot" cx="280" cy="188" r="3.5"/>
<rect class="box" x="330" y="166" width="46" height="44"/><rect class="box" x="376" y="166" width="28" height="44"/><circle class="dot" cx="390" cy="188" r="3.5"/>
<text class="c lg" x="23" y="188">7</text><text class="c lg" x="133" y="188">3</text><text class="c lg" x="243" y="188">9</text><text class="c lg" x="353" y="188">2</text>
<line class="ln arr" x1="60" y1="188" x2="107" y2="188"/><line class="ln arr" x1="170" y1="188" x2="217" y2="188"/><line class="ln arr" x1="280" y1="188" x2="327" y2="188"/><line class="ln arr" x1="390" y1="188" x2="437" y2="188"/>
<text class="l mut" x="444" y="188">null</text>
<text class="c sm mut" x="23" y="228">head</text>
</svg>
</div>
<figcaption>Dizide adres hesaplanır; bağlı listede oklar tek tek izlenir.</figcaption>
</figure>

## Dizi (array)

- Elemanlar **ardışık** bellekte durur. `a[i]` adresi “başlangıç + i × eleman boyu” ile hesaplanır: **O(1)**.
- Ortaya ekleme ya da silme, arkadaki bütün elemanları kaydırır: **O(n)**.
- **Dinamik dizi** (JavaScript `Array`, Java `ArrayList`) dolunca iki kat büyük yeni bir alana kopyalanır. Kopya pahalıdır ama seyrek olur; `push` ortalama (amortize) **O(1)**.
- Yan yana durdukları için işlemci önbelleğiyle (cache) iyi çalışır; pratikte çok hızlıdır.

> **JavaScript tuzağı:** `push`/`pop` dizinin sonunda çalışır, O(1). `shift`/`unshift` başta çalışır ve bütün elemanları kaydırır, O(n). Döngü içinde `shift` ile kuyruk yapmak gizli bir O(n²)'dir.

## Bağlı liste (linked list)

- Her **düğüm** (node) bir değer ve bir sonraki düğümün adresini (pointer) tutar. İlk düğüme **head** denir.
- Elindeki bir düğümün arkasına ekleme/silme sadece okları değiştirir: **O(1)**.
- i'nci elemana gitmek için baştan saymak gerekir: **O(n)**.
- Çeşitleri: **tek yönlü** (singly), **çift yönlü** (doubly, `prev` oku da var), **dairesel** (circular, son düğüm başa bağlanır).

```ts
class Dugum<T> {
  constructor(public deger: T, public sonraki: Dugum<T> | null = null) {}
}

// 7 → 3 → 9
const head = new Dugum(7, new Dugum(3, new Dugum(9)));
```

## Karşılaştırma

| İşlem | Dizi | Bağlı liste |
|---|---|---|
| i'nci elemana erişim | **O(1)** | O(n) |
| Arama (sırasız) | O(n) | O(n) |
| Başa ekleme | O(n) | **O(1)** |
| Sona ekleme | O(1) amortize | O(1) (tail tutuluyorsa) |
| Ortaya ekleme (yer biliniyorsa) | O(n) | **O(1)** |
| Ek bellek | yok | her düğümde pointer |

**Ne zaman hangisi?** Çoğu zaman dizi. Bağlı liste; sık sık baştan/ortadan ekleme-silme yapılan, indeksle erişimin gerekmediği yerlerde (ör. LRU önbelleğinde, hash tablosu ile birlikte) öne çıkar.

## Mülakatın klasiği: listeyi ters çevir

Üç işaretçiyle (önceki, şimdiki, sonraki) tek geçişte, O(n) zaman ve O(1) alan:

```ts
function tersCevir<T>(head: Dugum<T> | null) {
  let onceki: Dugum<T> | null = null;
  let simdiki = head;
  while (simdiki) {
    const sonraki = simdiki.sonraki; // 1. kaybetmeden önce sakla
    simdiki.sonraki = onceki;        // 2. oku geriye çevir
    onceki = simdiki;                // 3. bir adım ilerle
    simdiki = sonraki;
  }
  return onceki; // yeni head
}
```

Diğer sık sorulanlar:

- **Döngü var mı?** Floyd'un “kaplumbağa ve tavşan” yöntemi: biri birer, diğeri ikişer adım gider; bir yerde buluşurlarsa döngü vardır. O(n) zaman, O(1) alan.
- **Ortadaki eleman:** Aynı yöntem; hızlı olan sona vardığında yavaş olan ortadadır.
- **İki sıralı listeyi birleştir:** İki başı karşılaştırıp küçüğü yeni listeye ekle (merge sort'un birleştirme adımı).

## Kendini sına

<details>
<summary>Dizide indeksle erişim neden O(1)?</summary>

Elemanlar yan yana ve aynı boyutta olduğu için adres doğrudan hesaplanır: başlangıç adresi + indeks × eleman boyu. Kaç eleman olduğu fark etmez.

</details>

<details>
<summary>Bağlı listede ikili arama (binary search) yapılabilir mi?</summary>

Mantıken evet ama işe yaramaz: ortadaki elemana ulaşmak zaten O(n) sürer. İkili aramanın O(log n) olması rastgele erişime (O(1) indeks) dayanır.

</details>

<details>
<summary>Dinamik dizide push neden “amortize O(1)”?</summary>

Kapasite dolunca dizi iki katına kopyalanır (O(n)). Ama bu, n eleman eklendiğinde toplamda yaklaşık 2n kopya demektir; eleman başına ortalama sabit maliyet düşer.

</details>

<details>
<summary>Çift yönlü bağlı liste ne kazandırır, neye mal olur?</summary>

Kazanç: elindeki düğümü O(1)'de silebilir, iki yöne de gezebilirsin. Maliyet: her düğümde ikinci bir pointer (daha çok bellek) ve güncellenmesi gereken iki ok.

</details>
