---
title: Sık görülen problem kalıpları
description: İki işaretçi, kayan pencere, önek toplamı, geri izleme, dinamik programlama ve açgözlü yaklaşım. Soruyu görünce hangi kalıbı düşünmeli?
order: 8
---

> **Kısaca:** Kodlama sorularının çoğu birkaç kalıptan birine uyar. Soruyu okurken ipuçlarını yakala: “sıralı dizi” → iki işaretçi ya da ikili arama, “ardışık alt dizi” → kayan pencere, “bütün kombinasyonlar” → geri izleme, “en az/en çok kaç yolla” → dinamik programlama.

## Hangi ipucu, hangi kalıp?

| Soruda geçen | Düşün | Tipik maliyet |
|---|---|---|
| Sıralı dizi, çift/üçlü bul | **İki işaretçi** | O(n) |
| Ardışık alt dizi / alt metin, “en uzun / en kısa” | **Kayan pencere** | O(n) |
| “Daha önce gördüm mü?”, sayma, eşleştirme | **Hash (Map/Set)** | O(n) |
| Aralık toplamı tekrar tekrar soruluyor | **Önek toplamı** | O(1) sorgu |
| Sıralı veri ya da “en küçük uygun değer” | **İkili arama** | O(log n) |
| Bütün alt kümeler / permütasyonlar | **Geri izleme** | üstel |
| Alt problemler tekrar ediyor, “kaç yolla”, “en az maliyet” | **Dinamik programlama** | çoğunlukla O(n) – O(n²) |
| Katman, en kısa adım, ızgara | **BFS / DFS** | O(V + E) |
| En büyük / en küçük k tane | **Heap** | O(n log k) |

## İki işaretçi ve kayan pencere

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 210" role="img" aria-label="Üstte iki işaretçi: sıralı dizide L baştan, R sondan içeri doğru yaklaşıyor ve toplamı 9 olan 2 ile 7'yi buluyor. Altta kayan pencere: üç elemanlık pencere dizide sağa kayıyor.">
<text class="sans b sm" x="0" y="10">İki işaretçi: toplamı 9 olan çift (sıralı dizi)</text>
<rect class="box" x="0" y="24" width="52" height="38"/><rect class="box ok" x="52" y="24" width="52" height="38"/><rect class="box" x="104" y="24" width="52" height="38"/><rect class="box" x="156" y="24" width="52" height="38"/><rect class="box ok" x="208" y="24" width="52" height="38"/><rect class="box" x="260" y="24" width="52" height="38"/>
<text class="c" x="26" y="43">1</text><text class="c b" x="78" y="43">2</text><text class="c" x="130" y="43">4</text><text class="c" x="182" y="43">5</text><text class="c b" x="234" y="43">7</text><text class="c" x="286" y="43">11</text>
<line class="ln arr hl" x1="78" y1="92" x2="78" y2="68"/><text class="c sm acc b" x="78" y="102">L</text>
<line class="ln arr warm" x1="234" y1="92" x2="234" y2="68"/><text class="c sm wrm b" x="234" y="102">R</text>
<text class="sm l" x="340" y="30">1 + 11 = 12 &gt; 9 → R sola</text>
<text class="sm l" x="340" y="52">1 + 7 = 8 &lt; 9 → L sağa</text>
<text class="sm l okt b" x="340" y="74">2 + 7 = 9 ✓ bulundu</text>
<text class="sans b sm" x="0" y="132">Kayan pencere: ardışık 3 elemanın en büyük toplamı</text>
<rect class="box" x="0" y="146" width="52" height="38"/><rect class="box" x="52" y="146" width="52" height="38"/><rect class="box" x="104" y="146" width="52" height="38"/><rect class="box" x="156" y="146" width="52" height="38"/><rect class="box" x="208" y="146" width="52" height="38"/><rect class="box" x="260" y="146" width="52" height="38"/>
<text class="c" x="26" y="165">2</text><text class="c" x="78" y="165">1</text><text class="c" x="130" y="165">5</text><text class="c" x="182" y="165">1</text><text class="c" x="234" y="165">3</text><text class="c" x="286" y="165">2</text>
<rect class="box ghost" x="50" y="141" width="160" height="48" rx="6" style="stroke:var(--dg-hl-stroke);stroke-width:2"/>
<line class="ln arr hl" x1="150" y1="202" x2="200" y2="202"/>
<text class="sm l" x="340" y="152">Pencere bir sağa kayınca:</text>
<text class="sm l acc" x="340" y="174">toplam = önceki − çıkan + giren</text>
<text class="sm l mut" x="340" y="196">her adım O(1), toplam O(n)</text>
</svg>
</div>
</figure>

**İki işaretçi:** Sıralı dizide biri baştan, biri sondan başlar. Toplam küçükse sol ilerler, büyükse sağ geriler. Palindrom kontrolü, sıralı iki diziyi birleştirme, tekrarları yerinde silme da bu kalıptır.

**Kayan pencere:** Pencereyi her seferinde baştan toplamak O(n·k) olurdu. Bunun yerine çıkanı çıkar, gireni ekle:

```ts
// Tekrarsız karakterli en uzun alt metin ("abcabcbb" → 3)
function enUzun(s: string) {
  const sonGorulen = new Map<string, number>();
  let bas = 0, enIyi = 0;
  for (let i = 0; i < s.length; i++) {
    const onceki = sonGorulen.get(s[i]);
    if (onceki !== undefined && onceki >= bas) bas = onceki + 1; // pencereyi daralt
    sonGorulen.set(s[i], i);
    enIyi = Math.max(enIyi, i - bas + 1);
  }
  return enIyi;
}
```

## Önek toplamı (prefix sum)

`onek[i]` = ilk i elemanın toplamı. Bir kez O(n)'de hesapla; sonra herhangi bir `[l, r]` aralığının toplamı `onek[r + 1] - onek[l]`, yani **O(1)**. “Toplamı k olan alt dizi sayısı” sorusu önek toplamı + Map ile O(n)'de çözülür.

## Özyineleme ve geri izleme (backtracking)

Özyinelemenin iki parçası vardır: **durma koşulu** (base case) ve **kendini daha küçük girdiyle çağırma**. Geri izleme bunu “seç → dene → seçimi geri al” döngüsüyle bütün olasılıkları gezmek için kullanır:

```ts
// Bütün alt kümeler: [1,2] → [], [1], [1,2], [2]
function altKumeler(nums: number[]) {
  const sonuc: number[][] = [];
  const secilen: number[] = [];
  function gez(i: number) {
    sonuc.push([...secilen]);
    for (let j = i; j < nums.length; j++) {
      secilen.push(nums[j]);  // seç
      gez(j + 1);             // dene
      secilen.pop();          // geri al
    }
  }
  gez(0);
  return sonuc; // 2ⁿ alt küme → O(n · 2ⁿ)
}
```

Permütasyonlar, N-vezir, sudoku, “toplamı hedef olan kombinasyonlar” aynı iskelete oturur.

## Dinamik programlama (DP)

İki koşul: problem **alt problemlere bölünür** ve aynı alt problemler **tekrar tekrar** çıkar. Çözüm: her alt problemi bir kez çöz, sonucu sakla.

```ts
// Merdiven: her adımda 1 ya da 2 basamak. n basamağa kaç yolla çıkılır?
// yol(n) = yol(n-1) + yol(n-2)  (son adım 1 ya da 2 basamaktı)

// 1) Yukarıdan aşağı: özyineleme + not alma (memoization)
function yolMemo(n: number, memo = new Map<number, number>()): number {
  if (n <= 2) return n;
  if (!memo.has(n)) memo.set(n, yolMemo(n - 1, memo) + yolMemo(n - 2, memo));
  return memo.get(n)!;
}

// 2) Aşağıdan yukarı: tablo (tabulation), O(n) zaman, O(1) alan
function yolTablo(n: number) {
  if (n <= 2) return n;
  let a = 1, b = 2;
  for (let i = 3; i <= n; i++) [a, b] = [b, a + b];
  return b;
}
```

DP sorusunda sırasıyla şunları yaz: (1) **durum** ne? (`dp[i]` neyi temsil ediyor), (2) **geçiş** ne? (`dp[i]` öncekilerden nasıl hesaplanır), (3) **başlangıç** değerleri, (4) **cevap** nerede? Klasikler: en uzun ortak alt dizi (LCS), sırt çantası (knapsack), bozuk para üstü (coin change), en uzun artan alt dizi.

## Açgözlü (greedy) yaklaşım

Her adımda **o an en iyi görünen** seçimi yap ve geri dönme. Hızlıdır ama her problemde doğru sonuç vermez; doğruluğunu bir örnekle sına. Doğru çalıştığı örnekler: aralık planlama (en erken biteni seç), en az para sayısı (standart madeni paralarda), Dijkstra.

## Kendini sına

<details>
<summary>“Sıralı dizide toplamı hedef olan çift” sorusu için hash mi, iki işaretçi mi?</summary>

İkisi de O(n) zaman. Dizi zaten sıralıysa iki işaretçi O(1) ek alanla çözer; hash O(n) alan harcar. Dizi sıralı değilse hash (sıralamak O(n log n) olur).

</details>

<details>
<summary>Memoization ile tabulation farkı ne?</summary>

Memoization yukarıdan aşağı: özyinelemeli yazılır, sadece gereken alt problemler hesaplanır, ama call stack kullanır. Tabulation aşağıdan yukarı: döngüyle bütün tabloyu doldurur, stack taşması riski yoktur ve genelde alan optimize edilebilir.

</details>

<details>
<summary>Açgözlü yaklaşımın yanlış sonuç verdiği bir örnek?</summary>

Bozuk paralar 1, 3, 4 ve hedef 6 olsun. Açgözlü: önce en büyük (4), sonra 1 + 1 → 3 para. Doğrusu 3 + 3 → 2 para. Bu yüzden coin change genel halde DP ile çözülür.

</details>

<details>
<summary>Bir soruya takıldın, hiçbir kalıp aklına gelmiyor. Ne yaparsın?</summary>

Önce kaba kuvvet (brute force) çözümü söyle ve karmaşıklığını belirt; bu bile puan kazandırır. Sonra “nerede tekrar iş yapıyorum?” diye sor: tekrar eden arama → hash, tekrar eden toplama → önek/pencere, tekrar eden alt problem → DP. Bkz. [kodlama sorusuna yaklaşım](/mulakat-hazirligi/kodlama-sorusuna-yaklasim/).

</details>
