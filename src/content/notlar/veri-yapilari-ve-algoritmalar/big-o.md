---
title: Big-O ve karmaşıklık
description: Bir algoritmanın girdi büyüdükçe ne kadar yavaşladığını anlatan dil. Bütün algoritma sorularının ortak paydası.
order: 1
---

> **Kısaca:** Big-O, girdi (n) büyüdükçe çalışma süresinin ya da belleğin **nasıl büyüdüğünü** anlatır. Saniye ölçmez, büyüme hızını ölçer. Sabitler ve küçük terimler atılır: `3n² + 5n + 2` → **O(n²)**.

## Neden soruluyor?

Mülakatta bir çözüm yazdığında hemen ardından gelen soru şudur: *“Bunun zaman ve alan karmaşıklığı ne?”* Doğru çözüm yetmez; daha hızlısı var mı, ne kadar bellek harcıyor, bunu anlatabilmek beklenir.

## Büyüme eğrileri

n küçükken her algoritma hızlı görünür. Fark, n büyüdükçe ortaya çıkar:

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 352" role="img" aria-label="Girdi büyüdükçe O(1), O(log n), O(n), O(n log n), O(n kare) ve O(2 üzeri n) eğrilerinin büyümesi">
<line class="grid" x1="56" y1="238" x2="520" y2="238"/><text class="r sm mut" x="48" y="238">10</text>
<line class="grid" x1="56" y1="168" x2="520" y2="168"/><text class="r sm mut" x="48" y="168">20</text>
<line class="grid" x1="56" y1="98" x2="520" y2="98"/><text class="r sm mut" x="48" y="98">30</text>
<line class="grid" x1="56" y1="28" x2="520" y2="28"/><text class="r sm mut" x="48" y="28">40</text>
<text class="c sm mut" x="56.0" y="324">1</text>
<text class="c sm mut" x="153.7" y="324">5</text>
<text class="c sm mut" x="275.8" y="324">10</text>
<text class="c sm mut" x="397.9" y="324">15</text>
<text class="c sm mut" x="520.0" y="324">20</text>
<line class="ln" x1="56" y1="308" x2="520" y2="308"/>
<text class="c sm mut sans" x="288" y="346">n (girdi boyutu)</text>
<text class="sm mut sans" x="0" y="14" text-anchor="start">işlem sayısı</text>
<clipPath id="bigo-clip"><rect x="56" y="26" width="466" height="282"/></clipPath>
<polyline class="ln s s1" clip-path="url(#bigo-clip)" points="56.0,301.0 58.4,301.0 60.9,301.0 63.3,301.0 65.8,301.0 68.2,301.0 70.7,301.0 73.1,301.0 75.5,301.0 78.0,301.0 80.4,301.0 82.9,301.0 85.3,301.0 87.7,301.0 90.2,301.0 92.6,301.0 95.1,301.0 97.5,301.0 100.0,301.0 102.4,301.0 104.8,301.0 107.3,301.0 109.7,301.0 112.2,301.0 114.6,301.0 117.1,301.0 119.5,301.0 121.9,301.0 124.4,301.0 126.8,301.0 129.3,301.0 131.7,301.0 134.1,301.0 136.6,301.0 139.0,301.0 141.5,301.0 143.9,301.0 146.4,301.0 148.8,301.0 151.2,301.0 153.7,301.0 156.1,301.0 158.6,301.0 161.0,301.0 163.5,301.0 165.9,301.0 168.3,301.0 170.8,301.0 173.2,301.0 175.7,301.0 178.1,301.0 180.5,301.0 183.0,301.0 185.4,301.0 187.9,301.0 190.3,301.0 192.8,301.0 195.2,301.0 197.6,301.0 200.1,301.0 202.5,301.0 205.0,301.0 207.4,301.0 209.9,301.0 212.3,301.0 214.7,301.0 217.2,301.0 219.6,301.0 222.1,301.0 224.5,301.0 226.9,301.0 229.4,301.0 241.6,301.0 253.8,301.0 266.0,301.0 278.2,301.0 290.4,301.0 302.7,301.0 314.9,301.0 327.1,301.0 339.3,301.0 351.5,301.0 363.7,301.0 375.9,301.0 388.1,301.0 400.3,301.0 412.5,301.0 424.8,301.0 437.0,301.0 449.2,301.0 461.4,301.0 473.6,301.0 485.8,301.0 498.0,301.0 510.2,301.0"/>
<polyline class="ln s s2" clip-path="url(#bigo-clip)" points="56.0,308.0 58.4,307.0 60.9,306.2 63.3,305.4 65.8,304.6 68.2,303.9 70.7,303.3 73.1,302.6 75.5,302.1 78.0,301.5 80.4,301.0 82.9,300.5 85.3,300.0 87.7,299.6 90.2,299.2 92.6,298.7 95.1,298.4 97.5,298.0 100.0,297.6 102.4,297.2 104.8,296.9 107.3,296.6 109.7,296.3 112.2,295.9 114.6,295.6 117.1,295.3 119.5,295.1 121.9,294.8 124.4,294.5 126.8,294.3 129.3,294.0 131.7,293.8 134.1,293.5 136.6,293.3 139.0,293.0 141.5,292.8 143.9,292.6 146.4,292.4 148.8,292.2 151.2,292.0 153.7,291.7 156.1,291.5 158.6,291.4 161.0,291.2 163.5,291.0 165.9,290.8 168.3,290.6 170.8,290.4 173.2,290.2 175.7,290.1 178.1,289.9 180.5,289.7 183.0,289.6 185.4,289.4 187.9,289.3 190.3,289.1 192.8,288.9 195.2,288.8 197.6,288.6 200.1,288.5 202.5,288.3 205.0,288.2 207.4,288.1 209.9,287.9 212.3,287.8 214.7,287.7 217.2,287.5 219.6,287.4 222.1,287.3 224.5,287.1 226.9,287.0 229.4,286.9 241.6,286.3 253.8,285.7 266.0,285.2 278.2,284.6 290.4,284.2 302.7,283.7 314.9,283.2 327.1,282.8 339.3,282.4 351.5,282.0 363.7,281.6 375.9,281.3 388.1,280.9 400.3,280.6 412.5,280.3 424.8,279.9 437.0,279.6 449.2,279.3 461.4,279.0 473.6,278.8 485.8,278.5 498.0,278.2 510.2,278.0"/>
<polyline class="ln s s3" clip-path="url(#bigo-clip)" points="56.0,301.0 58.4,300.3 60.9,299.6 63.3,298.9 65.8,298.2 68.2,297.5 70.7,296.8 73.1,296.1 75.5,295.4 78.0,294.7 80.4,294.0 82.9,293.3 85.3,292.6 87.7,291.9 90.2,291.2 92.6,290.5 95.1,289.8 97.5,289.1 100.0,288.4 102.4,287.7 104.8,287.0 107.3,286.3 109.7,285.6 112.2,284.9 114.6,284.2 117.1,283.5 119.5,282.8 121.9,282.1 124.4,281.4 126.8,280.7 129.3,280.0 131.7,279.3 134.1,278.6 136.6,277.9 139.0,277.2 141.5,276.5 143.9,275.8 146.4,275.1 148.8,274.4 151.2,273.7 153.7,273.0 156.1,272.3 158.6,271.6 161.0,270.9 163.5,270.2 165.9,269.5 168.3,268.8 170.8,268.1 173.2,267.4 175.7,266.7 178.1,266.0 180.5,265.3 183.0,264.6 185.4,263.9 187.9,263.2 190.3,262.5 192.8,261.8 195.2,261.1 197.6,260.4 200.1,259.7 202.5,259.0 205.0,258.3 207.4,257.6 209.9,256.9 212.3,256.2 214.7,255.5 217.2,254.8 219.6,254.1 222.1,253.4 224.5,252.7 226.9,252.0 229.4,251.3 241.6,247.8 253.8,244.3 266.0,240.8 278.2,237.3 290.4,233.8 302.7,230.3 314.9,226.8 327.1,223.3 339.3,219.8 351.5,216.3 363.7,212.8 375.9,209.3 388.1,205.8 400.3,202.3 412.5,198.8 424.8,195.3 437.0,191.8 449.2,188.3 461.4,184.8 473.6,181.3 485.8,177.8 498.0,174.3 510.2,170.8"/>
<polyline class="ln s s4" clip-path="url(#bigo-clip)" points="56.0,308.0 58.4,306.9 60.9,305.8 63.3,304.6 65.8,303.2 68.2,301.9 70.7,300.4 73.1,298.9 75.5,297.3 78.0,295.7 80.4,294.0 82.9,292.3 85.3,290.5 87.7,288.7 90.2,286.8 92.6,284.9 95.1,282.9 97.5,280.9 100.0,278.9 102.4,276.8 104.8,274.7 107.3,272.6 109.7,270.4 112.2,268.2 114.6,266.0 117.1,263.7 119.5,261.4 121.9,259.1 124.4,256.8 126.8,254.4 129.3,252.0 131.7,249.6 134.1,247.1 136.6,244.7 139.0,242.2 141.5,239.6 143.9,237.1 146.4,234.5 148.8,232.0 151.2,229.4 153.7,226.7 156.1,224.1 158.6,221.4 161.0,218.7 163.5,216.0 165.9,213.3 168.3,210.6 170.8,207.8 173.2,205.0 175.7,202.2 178.1,199.4 180.5,196.6 183.0,193.8 185.4,190.9 187.9,188.0 190.3,185.1 192.8,182.2 195.2,179.3 197.6,176.4 200.1,173.4 202.5,170.4 205.0,167.5 207.4,164.5 209.9,161.5 212.3,158.4 214.7,155.4 217.2,152.3 219.6,149.3 222.1,146.2 224.5,143.1 226.9,140.0 229.4,136.9 241.6,121.1 253.8,105.1 266.0,88.7 278.2,72.1 290.4,55.3 302.7,38.2 314.9,20.9 327.1,14.0"/>
<polyline class="ln s s5" clip-path="url(#bigo-clip)" points="56.0,301.0 58.4,299.5 60.9,297.9 63.3,296.2 65.8,294.3 68.2,292.3 70.7,290.1 73.1,287.8 75.5,285.3 78.0,282.7 80.4,280.0 82.9,277.1 85.3,274.1 87.7,271.0 90.2,267.7 92.6,264.2 95.1,260.7 97.5,257.0 100.0,253.1 102.4,249.1 104.8,245.0 107.3,240.7 109.7,236.3 112.2,231.8 114.6,227.1 117.1,222.2 119.5,217.3 121.9,212.2 124.4,206.9 126.8,201.5 129.3,196.0 131.7,190.3 134.1,184.5 136.6,178.6 139.0,172.5 141.5,166.2 143.9,159.9 146.4,153.4 148.8,146.7 151.2,139.9 153.7,133.0 156.1,125.9 158.6,118.7 161.0,111.4 163.5,103.9 165.9,96.3 168.3,88.5 170.8,80.6 173.2,72.5 175.7,64.3 178.1,56.0 180.5,47.5 183.0,38.9 185.4,30.2 187.9,21.3 190.3,14.0"/>
<polyline class="ln s s6" clip-path="url(#bigo-clip)" points="56.0,294.0 58.4,293.0 60.9,291.9 63.3,290.8 65.8,289.5 68.2,288.2 70.7,286.8 73.1,285.3 75.5,283.6 78.0,281.9 80.4,280.0 82.9,278.0 85.3,275.8 87.7,273.5 90.2,271.1 92.6,268.4 95.1,265.6 97.5,262.5 100.0,259.2 102.4,255.8 104.8,252.0 107.3,248.0 109.7,243.7 112.2,239.1 114.6,234.1 117.1,228.8 119.5,223.1 121.9,217.0 124.4,210.5 126.8,203.5 129.3,196.0 131.7,188.0 134.1,179.3 136.6,170.1 139.0,160.2 141.5,149.6 143.9,138.2 146.4,126.1 148.8,113.0 151.2,99.0 153.7,84.0 156.1,67.9 158.6,50.7 161.0,32.2 163.5,14.0"/>
<circle class="f s1" cx="520.0" cy="301.0" r="4.5"/>
<text class="sm b l" x="530.0" y="301.0">O(1)</text>
<circle class="f s2" cx="520.0" cy="277.7" r="4.5"/>
<text class="sm b l" x="530.0" y="277.7">O(log n)</text>
<circle class="f s3" cx="520.0" cy="168.0" r="4.5"/>
<text class="sm b l" x="530.0" y="168.0">O(n)</text>
<circle class="f s4" cx="314.9" cy="28.0" r="4.5"/>
<text class="sm b l" x="322.9" y="18.0">O(n log n)</text>
<circle class="f s5" cx="187.9" cy="28.0" r="4.5"/>
<text class="sm b l" x="195.9" y="18.0">O(n²)</text>
<circle class="f s6" cx="163.5" cy="28.0" r="4.5"/>
<text class="sm b r" x="155.5" y="18.0">O(2ⁿ)</text>
</svg>
</div>
<figcaption>n = 20'de O(1) hâlâ 1 işlem, O(2ⁿ) ise bir milyonu geçti. Grafik 40 işlemde kesildi.</figcaption>
</figure>

Aynı şeyin sayılarla hali (yaklaşık işlem sayısı):

| Karmaşıklık | Adı | n = 10 | n = 1.000 | n = 1.000.000 |
|---|---|---|---|---|
| O(1) | sabit | 1 | 1 | 1 |
| O(log n) | logaritmik | 3 | 10 | 20 |
| O(n) | doğrusal | 10 | 1.000 | 1.000.000 |
| O(n log n) | doğrusal-logaritmik | 33 | 10.000 | 20.000.000 |
| O(n²) | karesel | 100 | 1.000.000 | 10¹² (bitmez) |
| O(2ⁿ) | üstel | 1.024 | bitmez | bitmez |

Pratik bir ölçü: bilgisayar saniyede kabaca **10⁸** basit işlem yapar. n = 10⁶ için O(n log n) rahat çalışır, O(n²) çalışmaz.

## Her sınıftan bir örnek

```ts
// O(1): dizinin boyutu ne olursa olsun tek adım
const ilk = (a: number[]) => a[0];

// O(log n): her adımda arama alanı yarıya iner (ikili arama)
function ikiliArama(a: number[], hedef: number) {
  let lo = 0, hi = a.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (a[mid] === hedef) return mid;
    if (a[mid] < hedef) lo = mid + 1; else hi = mid - 1;
  }
  return -1;
}

// O(n): her elemana bir kez bak
const toplam = (a: number[]) => a.reduce((s, x) => s + x, 0);

// O(n²): iç içe iki döngü
function ciftVarMi(a: number[]) {
  for (let i = 0; i < a.length; i++)
    for (let j = i + 1; j < a.length; j++)
      if (a[i] === a[j]) return true;
  return false;
}
```

O(n log n) en çok **iyi sıralama algoritmalarında** (merge sort, `Array.prototype.sort`) görülür. O(2ⁿ) ise bir kümenin bütün alt kümelerini denemek gibi “her eleman için iki seçenek” durumlarında çıkar.

## Hesaplama kuralları

1. **Sabitleri at:** `2n` → O(n). İki ayrı döngü art arda çalışıyorsa O(n + n) = O(n).
2. **Baskın terimi tut:** `n² + n` → O(n²). Büyük n'de küçük terimin etkisi kaybolur.
3. **Art arda adımlar toplanır, iç içe adımlar çarpılır:** iki ayrı döngü O(n + m), iç içe iki döngü O(n · m).
4. **Her adımda yarıya bölmek log n demektir:** 1.000.000 → 500.000 → … → 1 yaklaşık 20 adım.
5. **Farklı girdilere farklı harf ver:** iki diziyi karşılaştırıyorsan O(n²) değil **O(n · m)** yaz.

## Alan karmaşıklığı

Aynı mantık bellek için de geçerli. Girdi dışında **ek olarak** ne kadar yer ayırdığına bakılır:

- Birkaç değişken: **O(1)** ek alan.
- Girdinin kopyası ya da bir `Set`/`Map`: **O(n)**.
- Özyineleme de yer kaplar: derinliği n olan özyineleme, çağrı yığınında **O(n)** yer tutar.

Sık görülen takas: **bellek harcayıp zaman kazanmak.** Yukarıdaki `ciftVarMi` O(n²) zaman, O(1) alan; bir `Set` ile O(n) zaman, O(n) alan olur:

```ts
function ciftVarMiHizli(a: number[]) {
  const gorulen = new Set<number>();
  for (const x of a) {
    if (gorulen.has(x)) return true; // Set'te arama ortalama O(1)
    gorulen.add(x);
  }
  return false;
}
```

## En iyi, ortalama, en kötü durum

- **En kötü durum** (Big-O ile genelde kastedilen): Doğrusal aramada aranan eleman en sonda ya da hiç yok → O(n).
- **Ortalama durum:** Hash tablosunda arama ortalama O(1), ama bütün anahtarlar çakışırsa en kötü O(n).
- **Amortize (dağıtılmış) maliyet:** Dinamik dizi (`push`) dolunca iki kat büyüklükte yeni yere kopyalanır. Bu tek seferlik O(n), ama nadir olduğu için **ortalama push maliyeti O(1)** kalır.

> **İpucu:** Big-O (üst sınır), Big-Ω (alt sınır) ve Big-Θ (sıkı sınır) farkı sorulursa: Günlük kullanımda “O(n)” derken çoğu zaman aslında Θ(n) kastedilir; yani hem üst hem alt sınır n.

## Kendini sına

<details>
<summary>İç içe iki döngü her zaman O(n²) mi?</summary>

Hayır. İç döngü sabit sayıda dönüyorsa (ör. her zaman 26 harf) O(n). İç döngü dış döngüden bağımsız başka bir girdiyi geziyorsa O(n · m). İç döngü her adımda yarıya iniyorsa O(n log n).

</details>

<details>
<summary>Bir diziyi önce sıralayıp sonra tek döngüyle gezmek ne kadar sürer?</summary>

Sıralama O(n log n) + gezinme O(n) = **O(n log n)**. Toplamda baskın terim kalır.

</details>

<details>
<summary>Neden O(log n)'de logaritmanın tabanı yazılmaz?</summary>

Tabanlar arasında geçiş sabit bir çarpandır (log₂ n = log₁₀ n / log₁₀ 2). Big-O sabitleri attığı için hepsi aynı sınıftır.

</details>

<details>
<summary>Fibonacci'nin basit özyinelemeli hali neden yavaş?</summary>

`fib(n) = fib(n-1) + fib(n-2)` her çağrıda iki çağrı açar ve aynı değerleri tekrar tekrar hesaplar: yaklaşık **O(2ⁿ)**. Hesaplanan değerleri saklamak (memoization) bunu **O(n)**'e indirir; bkz. [problem kalıpları](/veri-yapilari-ve-algoritmalar/problem-kaliplari/).

</details>
