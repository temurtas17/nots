---
title: Ağaçlar, BST ve heap
description: Hiyerarşik veri, ikili arama ağacı, dört gezinme sırası ve öncelik kuyruğunun arkasındaki heap.
order: 5
---

> **Kısaca:** **Ağaç** (tree), döngüsü olmayan, kökten dallara inen bir yapıdır. **İkili arama ağacında** (BST) her düğümün solundakiler küçük, sağındakiler büyüktür; dengeliyse arama **O(log n)**. **Heap** ise en küçüğü (ya da en büyüğü) hep tepede tutan bir ağaçtır; öncelik kuyruğunun temelidir.

## Terimler

- **Kök (root):** en üstteki düğüm. **Yaprak (leaf):** çocuğu olmayan düğüm.
- **Ebeveyn / çocuk (parent / child)**, **derinlik** (köke uzaklık), **yükseklik** (en uzun kök-yaprak yolu).
- **İkili ağaç (binary tree):** her düğümün en fazla iki çocuğu var.

Ağaçlar her yerde: dosya sistemi, HTML DOM'u, Angular bileşen ağacı, veritabanı indeksleri (B-tree), JSON.

## İkili arama ağacı (BST)

Kural: **sol alt ağaç < düğüm < sağ alt ağaç**. Arama her adımda bir yarıyı eler:

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 260" role="img" aria-label="Kökü 8 olan ikili arama ağacı. 7 aranırken 8, 3, 6 ve 7 düğümlerinden geçiliyor.">
<line class="ln hl" x1="320" y1="30" x2="180" y2="95"/><line class="ln" x1="320" y1="30" x2="460" y2="95"/>
<line class="ln" x1="180" y1="95" x2="110" y2="160"/><line class="ln hl" x1="180" y1="95" x2="250" y2="160"/><line class="ln" x1="460" y1="95" x2="540" y2="160"/>
<line class="ln" x1="250" y1="160" x2="210" y2="225"/><line class="ln hl" x1="250" y1="160" x2="290" y2="225"/><line class="ln" x1="540" y1="160" x2="500" y2="225"/>
<circle class="box hl" cx="320" cy="30" r="20"/><circle class="box hl" cx="180" cy="95" r="20"/><circle class="box" cx="460" cy="95" r="20"/>
<circle class="box" cx="110" cy="160" r="20"/><circle class="box hl" cx="250" cy="160" r="20"/><circle class="box" cx="540" cy="160" r="20"/>
<circle class="box" cx="210" cy="225" r="20"/><circle class="box ok" cx="290" cy="225" r="20"/><circle class="box" cx="500" cy="225" r="20"/>
<text class="c b" x="320" y="30">8</text><text class="c b" x="180" y="95">3</text><text class="c" x="460" y="95">10</text>
<text class="c" x="110" y="160">1</text><text class="c b" x="250" y="160">6</text><text class="c" x="540" y="160">14</text>
<text class="c" x="210" y="225">4</text><text class="c b" x="290" y="225">7</text><text class="c" x="500" y="225">13</text>
<text class="l sm mut" x="348" y="30">kök (root)</text>
<text class="l sm mut" x="526" y="225">yaprak</text>
<text class="r sm acc" x="236" y="58">7 &lt; 8 → sol</text>
<text class="l sm acc" x="222" y="120">7 &gt; 3 → sağ</text>
<text class="l sm acc" x="282" y="185">7 &gt; 6 → sağ</text>
</svg>
</div>
<figcaption>7'yi bulmak için 9 düğümün sadece 4'üne bakıldı. Her adım bir alt ağacı tamamen eler.</figcaption>
</figure>

| İşlem | Dengeli BST | Dengesiz (en kötü) |
|---|---|---|
| Arama / ekleme / silme | **O(log n)** | O(n) |

**Dengesizlik tehlikesi:** Sıralı veriyi (1, 2, 3, 4...) basit bir BST'ye eklersen her eleman sağa gider ve ağaç bir bağlı listeye döner. **Kendini dengeleyen** ağaçlar (AVL, kırmızı-siyah ağaç) her eklemede döndürmeler yaparak yüksekliği log n'de tutar. Java'nın `TreeMap`'i kırmızı-siyah ağaçtır.

## Dört gezinme sırası

```ts
type Agac = { deger: number; sol?: Agac; sag?: Agac };

function inorder(d?: Agac): number[] {      // sol, kök, sağ
  return d ? [...inorder(d.sol), d.deger, ...inorder(d.sag)] : [];
}
// preorder:  kök, sol, sağ   → ağacı kopyalamak, serileştirmek
// postorder: sol, sağ, kök   → silmek, alt ağaçlardan sonuç toplamak
```

- **Inorder** bir BST'de değerleri **sıralı** verir: 1, 3, 4, 6, 7, 8, 10, 13, 14. “Bu ağaç geçerli bir BST mi?” sorusunun cevabı buradan çıkar.
- **Seviye sırası (level order / BFS):** Bir kuyrukla katman katman gezilir: 8 | 3, 10 | 1, 6, 14 | 4, 7, 13.

Çoğu ağaç sorusu aynı kalıba uyar: *“Sol alt ağaç için çöz, sağ alt ağaç için çöz, ikisini birleştir.”*

```ts
// Ağacın yüksekliği
const yukseklik = (d?: Agac): number =>
  d ? 1 + Math.max(yukseklik(d.sol), yukseklik(d.sag)) : 0;
```

## Heap (yığın ağacı)

**Min-heap** kuralı: her ebeveyn, çocuklarından **küçük ya da eşittir**. Böylece en küçük eleman hep köktedir. (Max-heap tersi.) Heap tam bir ikili ağaçtır, bu yüzden **dizide** saklanır:

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 200" role="img" aria-label="Min-heap: kökte 1. Aynı heap dizide 1, 3, 2, 7, 4, 5, 9 olarak duruyor. İndeks 1'deki 3'ün çocukları indeks 3 ve 4'te.">
<line class="ln" x1="150" y1="30" x2="80" y2="90"/><line class="ln" x1="150" y1="30" x2="220" y2="90"/>
<line class="ln warm" x1="80" y1="90" x2="45" y2="150"/><line class="ln warm" x1="80" y1="90" x2="115" y2="150"/>
<line class="ln" x1="220" y1="90" x2="185" y2="150"/><line class="ln" x1="220" y1="90" x2="255" y2="150"/>
<circle class="box" cx="150" cy="30" r="19"/><circle class="box hl" cx="80" cy="90" r="19"/><circle class="box" cx="220" cy="90" r="19"/>
<circle class="box warm" cx="45" cy="150" r="19"/><circle class="box warm" cx="115" cy="150" r="19"/><circle class="box" cx="185" cy="150" r="19"/><circle class="box" cx="255" cy="150" r="19"/>
<text class="c b" x="150" y="30">1</text><text class="c" x="80" y="90">3</text><text class="c" x="220" y="90">2</text>
<text class="c" x="45" y="150">7</text><text class="c" x="115" y="150">4</text><text class="c" x="185" y="150">5</text><text class="c" x="255" y="150">9</text>
<text class="c sm mut" x="351" y="56">0</text><text class="c sm mut" x="393" y="56">1</text><text class="c sm mut" x="435" y="56">2</text><text class="c sm mut" x="477" y="56">3</text><text class="c sm mut" x="519" y="56">4</text><text class="c sm mut" x="561" y="56">5</text><text class="c sm mut" x="603" y="56">6</text>
<rect class="box" x="330" y="68" width="42" height="38"/><rect class="box hl" x="372" y="68" width="42" height="38"/><rect class="box" x="414" y="68" width="42" height="38"/><rect class="box warm" x="456" y="68" width="42" height="38"/><rect class="box warm" x="498" y="68" width="42" height="38"/><rect class="box" x="540" y="68" width="42" height="38"/><rect class="box" x="582" y="68" width="42" height="38"/>
<text class="c b" x="351" y="87">1</text><text class="c" x="393" y="87">3</text><text class="c" x="435" y="87">2</text><text class="c" x="477" y="87">7</text><text class="c" x="519" y="87">4</text><text class="c" x="561" y="87">5</text><text class="c" x="603" y="87">9</text>
<text class="sm l" x="330" y="136">i'nin çocukları: 2i + 1 ve 2i + 2</text>
<text class="sm l" x="330" y="160">i'nin ebeveyni: ⌊(i − 1) / 2⌋</text>
<text class="sm l mut" x="330" y="184">ör. i = 1 (3) → çocuklar 3 ve 4 (7, 4)</text>
</svg>
</div>
<figcaption>Aynı heap: solda ağaç olarak, sağda dizide. Pointer gerekmez; indeks hesabı yeter.</figcaption>
</figure>

| İşlem | Maliyet | Nasıl |
|---|---|---|
| En küçüğe bak | O(1) | `heap[0]` |
| Ekleme | O(log n) | sona ekle, ebeveyninden küçükse yukarı kaydır |
| En küçüğü çıkar | O(log n) | sonu köke taşı, çocuğundan büyükse aşağı kaydır |
| Diziden heap kurmak | O(n) | “heapify” |

**Nerede kullanılır?** Öncelik kuyruğu, Dijkstra en kısa yol algoritması, iş zamanlayıcılar ve **“en büyük k eleman”** soruları: k boyutlu bir min-heap tut, yeni eleman tepedekinden büyükse değiştir → O(n log k).

> **Not:** JavaScript'te hazır heap yok. Mülakatta “heap'im olduğunu varsayıyorum” demek genelde kabul edilir; istenirse yukarı/aşağı kaydırma 20 satırda yazılır.

## Trie (önek ağacı)

Her düğüm bir harf; kökten bir düğüme giden yol bir öneki temsil eder. **Otomatik tamamlama** ve “bu önekle başlayan kelime var mı?” sorularında kullanılır. Arama süresi kelime uzunluğu kadardır, sözlükteki kelime sayısından bağımsızdır.

## Kendini sına

<details>
<summary>Bir ikili ağacın geçerli BST olup olmadığını nasıl kontrol edersin?</summary>

Sadece “sol çocuk < düğüm < sağ çocuk” bakmak yetmez; kural bütün alt ağaç için geçerli olmalı. Ya inorder gezip dizinin kesin artan olduğunu kontrol et, ya da özyinelemede her düğüme izin verilen (min, max) aralığını taşı.

</details>

<details>
<summary>Heap ile sıralı dizi arasındaki fark ne? İkisi de en küçüğü verir.</summary>

Sıralı dizide en küçüğü almak O(1) ama yeni eleman eklemek O(n) (kaydırma). Heap'te ekleme de çıkarma da O(log n). Sürekli ekleme + en küçüğü alma yapılan durumlarda heap kazanır.

</details>

<details>
<summary>Ağaç gezerken özyineleme mi, döngü mü?</summary>

Özyineleme kısa ve okunaklıdır, mülakatta genelde yeterlidir. Ağaç çok derinse (dengesiz, 10⁵ seviye) call stack taşabilir; o zaman açık bir stack (DFS) ya da kuyruk (BFS) ile döngü kullanılır.

</details>
