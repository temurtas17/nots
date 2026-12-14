---
title: Hash tablosu
description: Anahtardan değere ortalama O(1)'de ulaşmanın yolu. Mülakat sorularının yarısı “bir Map kullan” diye çözülür.
order: 4
---

> **Kısaca:** Hash tablosu, anahtarı bir **hash fonksiyonundan** geçirip bir dizi indeksine çevirir ve değeri o “kovaya” (bucket) koyar. Ekleme, silme ve arama **ortalama O(1)**. İki anahtar aynı kovaya düşerse buna **çakışma** (collision) denir.

## Nasıl çalışır?

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 220" role="img" aria-label="elma, armut ve kiraz anahtarları hash fonksiyonundan geçip beş kovalı bir diziye yerleşiyor. armut ve kiraz aynı kovaya düşüyor ve zincir oluşturuyor.">
<rect class="box" x="0" y="40" width="100" height="32" rx="6"/><rect class="box" x="0" y="100" width="100" height="32" rx="6"/><rect class="box" x="0" y="160" width="100" height="32" rx="6"/>
<text class="c" x="50" y="56">"elma"</text><text class="c" x="50" y="116">"armut"</text><text class="c" x="50" y="176">"kiraz"</text>
<line class="ln arr" x1="100" y1="56" x2="147" y2="104"/><line class="ln arr" x1="100" y1="116" x2="147" y2="116"/><line class="ln arr" x1="100" y1="176" x2="147" y2="128"/>
<rect class="box hl" x="150" y="86" width="120" height="60" rx="8"/>
<text class="c sm b" x="210" y="106">hash(anahtar)</text><text class="c sm" x="210" y="126">% 5</text>
<line class="ln arr" x1="270" y1="108" x2="327" y2="82"/><line class="ln arr warm" x1="270" y1="124" x2="327" y2="150"/>
<text class="c sm mut" x="342" y="44">0</text><text class="c sm mut" x="342" y="80">1</text><text class="c sm mut" x="342" y="116">2</text><text class="c sm mut" x="342" y="152">3</text><text class="c sm mut" x="342" y="188">4</text>
<rect class="box" x="330" y="26" width="46" height="36"/><rect class="box" x="330" y="62" width="46" height="36"/><rect class="box" x="330" y="98" width="46" height="36"/><rect class="box warm" x="330" y="134" width="46" height="36"/><rect class="box" x="330" y="170" width="46" height="36"/>
<circle class="dot" cx="362" cy="80" r="3.5"/><circle class="dot" cx="362" cy="152" r="3.5"/>
<line class="ln arr" x1="362" y1="80" x2="407" y2="80"/><line class="ln arr warm" x1="362" y1="152" x2="407" y2="152"/>
<rect class="box" x="410" y="64" width="90" height="32" rx="6"/><text class="c sm" x="455" y="80">elma: 5</text>
<rect class="box warm" x="410" y="136" width="90" height="32" rx="6"/><text class="c sm" x="455" y="152">armut: 2</text>
<line class="ln arr warm" x1="500" y1="152" x2="527" y2="152"/>
<rect class="box warm" x="530" y="136" width="90" height="32" rx="6"/><text class="c sm" x="575" y="152">kiraz: 8</text>
</svg>
</div>
<figcaption>“armut” ve “kiraz” aynı kovaya düştü (çakışma). Zincirleme yönteminde aynı kovada küçük bir liste tutulur.</figcaption>
</figure>

1. Anahtar hash fonksiyonundan geçer ve bir sayı çıkar: `hash("elma") = 1.734.221`.
2. Sayı, kova sayısına göre bölümden kalanla indekse çevrilir: `1.734.221 % 5 = 1`.
3. Değer o kovaya yazılır. Aramada aynı hesap tekrar yapılır ve doğrudan o kovaya gidilir.

İyi bir hash fonksiyonu **hızlıdır**, aynı girdiye **hep aynı** sonucu verir ve anahtarları kovalara **eşit dağıtır**.

## Çakışmalar ve yeniden boyutlandırma

- **Zincirleme (chaining):** Her kova bir liste tutar; aynı kovaya düşenler arka arkaya eklenir.
- **Açık adresleme (open addressing):** Kova doluysa bir sonraki boş kova aranır.
- **Doluluk oranı (load factor)** = eleman sayısı / kova sayısı. Bu oran bir eşiği (ör. 0,75) geçince tablo iki katına büyütülür ve her şey yeniden yerleştirilir (**rehash**). Tek seferlik O(n), ama amortize O(1).
- **En kötü durum:** Bütün anahtarlar aynı kovaya düşerse arama O(n) olur. Bu yüzden “ortalama O(1)” denir.

## JavaScript'te: Object, Map ve Set

| | `Object` | `Map` | `Set` |
|---|---|---|---|
| Ne tutar | anahtar → değer | anahtar → değer | sadece benzersiz değerler |
| Anahtar türü | string / symbol | **her şey** (nesne, sayı...) | — |
| Sıra | karışık kurallar | **ekleme sırası** | ekleme sırası |
| Boyut | `Object.keys(o).length` | `map.size` | `set.size` |
| Sık ekleme/silme | yavaşlayabilir | **bunun için tasarlandı** | bunun için tasarlandı |

Algoritma sorularında `Map` ve `Set` tercih edilir. `Object` daha çok sabit şekilli veri (JSON) içindir.

## Klasik soru: Two Sum

“Toplamı hedefe eşit olan iki elemanın indekslerini bul.” Kaba kuvvet iki döngüyle O(n²). Hash ile tek geçişte:

```ts
function twoSum(nums: number[], hedef: number): [number, number] | null {
  const gorulen = new Map<number, number>(); // değer → indeks
  for (let i = 0; i < nums.length; i++) {
    const eksik = hedef - nums[i];
    if (gorulen.has(eksik)) return [gorulen.get(eksik)!, i];
    gorulen.set(nums[i], i);
  }
  return null;
}

twoSum([2, 7, 11, 15], 9); // [0, 1]
```

O(n) zaman, O(n) alan: bellek harcayıp zamandan kazandık.

**Hash ile çözülen diğer kalıplar:**

- **Sayma (frekans):** En sık geçen kelime, iki kelime anagram mı? → `Map<karakter, adet>`.
- **Gruplama:** Anagramları grupla → anahtar olarak sıralanmış kelimeyi kullan.
- **Daha önce gördüm mü?** Tekrar eden eleman, döngü tespiti → `Set`.

## Kendini sına

<details>
<summary>Hash tablosunda arama neden “ortalama” O(1), neden kesin değil?</summary>

Çakışmalar yüzünden. Kötü bir hash fonksiyonu ya da kötü niyetli girdiler bütün anahtarları aynı kovaya düşürürse o kova n elemanlı bir listeye döner ve arama O(n) olur.

</details>

<details>
<summary>Bir nesneyi Map'e anahtar yaparsan ne olur?</summary>

`Map` nesneleri **referansıyla** karşılaştırır. İçeriği aynı olan iki ayrı nesne iki ayrı anahtardır: `map.get({id: 1})` daha önce eklenen `{id: 1}`'i bulmaz. Bu yüzden genelde anahtar olarak `id` gibi bir primitive kullanılır.

</details>

<details>
<summary>Hash tablosu ile ikili arama ağacı (BST) arasında nasıl seçim yaparsın?</summary>

Sadece “var mı / değeri ne” soruluyorsa hash tablosu (ortalama O(1)). Sıralı gezinme, en küçük/en büyük, aralık sorgusu (“10 ile 20 arasındakiler”) gerekiyorsa dengeli BST (O(log n)). Hash tablosu sırayı korumaz.

</details>

<details>
<summary>LRU önbelleği nasıl yapılır?</summary>

Hash tablosu + çift yönlü bağlı liste. Map, anahtardan düğüme O(1) erişim verir; liste kullanım sırasını tutar. Erişilen düğüm başa taşınır, kapasite dolunca sondaki atılır. Hepsi O(1). JavaScript'te `Map` ekleme sırasını koruduğu için, erişilen anahtarı silip yeniden eklemek de aynı işi görür.

</details>
