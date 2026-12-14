---
title: Eşzamanlılık sorunları
description: Yarış durumu, kritik bölge, mutex ve semafor, kilitlenme (deadlock) ve dört koşulu, açlık; JavaScript'te asenkron yarışlar.
order: 2
---

> **Kısaca:** Birden çok iş parçacığı (ya da asenkron işlem) **aynı veriye** erişip en az biri **yazarsa**, sonuç çalışma sırasına bağlı hale gelir: **yarış durumu** (race condition). Çözüm, kritik bölgeyi **kilitle** (mutex) korumak ya da atomik işlemler kullanmaktır. Kilitler yanlış kullanılırsa iki iş birbirini sonsuza kadar bekler: **deadlock**.

## Yarış durumu

`sayac++` tek satır gibi görünür ama aslında üç adımdır: **oku → artır → yaz**. İki thread araya girerse bir artış kaybolur:

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 196" role="img" aria-label="Sayaç 5. Thread 1 okur 5, Thread 2 okur 5, Thread 1 yazar 6, Thread 2 yazar 6. İki artış yapıldı ama sonuç 7 değil 6.">
<text class="sans b sm" x="0" y="14">zaman ↓</text>
<text class="c sans b sm" x="200" y="14">Thread 1</text><text class="c sans b sm" x="420" y="14">Thread 2</text><text class="c sans b sm" x="590" y="14">sayac</text>
<rect class="box hl" x="120" y="30" width="160" height="30" rx="4"/><text class="c sm" x="200" y="45">oku → 5</text><text class="c sm" x="590" y="45">5</text>
<rect class="box warm" x="340" y="70" width="160" height="30" rx="4"/><text class="c sm" x="420" y="85">oku → 5</text><text class="c sm" x="590" y="85">5</text>
<rect class="box hl" x="120" y="110" width="160" height="30" rx="4"/><text class="c sm" x="200" y="125">yaz 5 + 1 = 6</text><text class="c sm" x="590" y="125">6</text>
<rect class="box warm" x="340" y="150" width="160" height="30" rx="4"/><text class="c sm" x="420" y="165">yaz 5 + 1 = 6</text><text class="c sm badt b" x="590" y="165">6 ✗</text>
<line class="grid" x1="550" y1="24" x2="550" y2="190"/>
<text class="sm badt sans" x="0" y="190">Beklenen 7, sonuç 6: bir artış kayboldu.</text>
</svg>
</div>
</figure>

**Kritik bölge** (critical section), aynı anda sadece bir iş parçacığının girmesi gereken kod parçasıdır. Çözümler:

- **Kilit (mutex):** Giren kilidi alır, çıkarken bırakır; diğerleri bekler.
- **Atomik işlemler:** Donanımın tek adımda yaptığı “oku-değiştir-yaz” (`AtomicInteger.incrementAndGet`, `Atomics.add`). Veritabanında: `UPDATE ... SET sayac = sayac + 1`.
- **Paylaşmamak:** Her thread kendi verisinde çalışsın, sonuçlar sonda birleştirilsin; ya da değişmez (immutable) veri kullan.
- **Mesajlaşma:** Veriyi paylaşmak yerine mesaj gönder (Node worker'ları, aktör modeli, kuyruklar).

## Mutex ve semafor

| | Mutex | Semafor |
|---|---|---|
| Aynı anda kaç kişi | **1** | **N** (sayaçlı) |
| Benzetme | tek kişilik tuvalet anahtarı | otoparkın boş yer sayacı |
| Kullanım | paylaşılan veriyi korumak | sınırlı kaynağa erişimi sınırlamak (ör. en fazla 10 veritabanı bağlantısı, aynı anda 5 indirme) |

**Okuma-yazma kilidi** (read-write lock): Aynı anda birçok okuyucuya izin verir, yazıcıya tek başına izin verir. Okuma ağırlıklı verilerde verimlidir.

## Deadlock (kilitlenme)

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 170" role="img" aria-label="Thread 1 kaynak A'yı tutuyor ve B'yi bekliyor. Thread 2 kaynak B'yi tutuyor ve A'yı bekliyor. Döngüsel bekleme oluşuyor.">
<rect class="box hl" x="60" y="20" width="150" height="44" rx="8"/><text class="c b" x="135" y="42">Thread 1</text>
<rect class="box warm" x="430" y="20" width="150" height="44" rx="8"/><text class="c b" x="505" y="42">Thread 2</text>
<rect class="box" x="60" y="112" width="150" height="44" rx="8"/><text class="c b" x="135" y="134">Kaynak A</text>
<rect class="box" x="430" y="112" width="150" height="44" rx="8"/><text class="c b" x="505" y="134">Kaynak B</text>
<line class="ln arr hl" x1="135" y1="108" x2="135" y2="68"/><text class="r sm acc sans" x="128" y="90">tutuyor</text>
<line class="ln arr warm" x1="505" y1="108" x2="505" y2="68"/><text class="l sm wrm sans" x="512" y="90">tutuyor</text>
<line class="ln arr bad dash" x1="210" y1="54" x2="426" y2="122"/><text class="c sm badt sans" x="252" y="50">bekliyor</text>
<line class="ln arr bad dash" x1="430" y1="54" x2="214" y2="122"/><text class="c sm badt sans" x="388" y="50">bekliyor</text>
</svg>
</div>
<figcaption>İkisi de diğerinin bıraktığı kaynağı bekliyor; hiçbiri ilerleyemiyor.</figcaption>
</figure>

Deadlock için **dört koşulun hepsi** gerekir (Coffman koşulları). Birini kırmak yeter:

1. **Karşılıklı dışlama:** Kaynak aynı anda tek kişide olabilir.
2. **Tut ve bekle:** Bir kaynağı tutarken başkasını beklemek.
3. **Zorla alınamazlık:** Kaynak sahibinden zorla alınamaz.
4. **Döngüsel bekleme:** A, B'yi; B, A'yı bekler.

**Pratik önlemler:** Kilitleri her zaman **aynı sırayla** al (döngüyü kırar), kilit beklerken **zaman aşımı** koy, kilidi tutarken başka iş (ağ, kullanıcı) bekleme, mümkünse tek kilit ya da kilitsiz yapı kullan. Veritabanları deadlock'u kendileri tespit edip bir transaction'ı iptal eder; uygulama yeniden denemeye hazır olmalıdır.

**Akrabaları:**

- **Livelock:** İki iş birbirine sürekli yol veriyor, ikisi de ilerlemiyor (koridorda karşılaşıp aynı tarafa kayan iki kişi).
- **Starvation (açlık):** Bir iş öncelik ya da şans yüzünden kaynağa hiç ulaşamıyor.

## JavaScript tek thread'li, yarış olmaz mı?

Olur. Aynı anda iki satır çalışmaz ama `await` noktalarında araya başka işler girer:

```ts
async function stokDus(urunId: number) {
  const stok = await db.stokOku(urunId);      // iki istek aynı anda 1 okur
  if (stok > 0) {
    await db.stokYaz(urunId, stok - 1);       // ikisi de 0 yazar → iki satış, tek ürün
  }
}
```

Çözüm uygulamada değil **veritabanında**: atomik koşullu güncelleme (`UPDATE stok SET adet = adet - 1 WHERE id = $1 AND adet > 0`) ya da satır kilidi. Ön yüzde de benzer yarışlar vardır: arama kutusunda geç gelen eski cevap yenisinin üzerine yazar; `switchMap` bunu önler. Bkz. [transaction ve kilitler](/veritabanlari/transaction-ve-acid/).

## Kendini sına

<details>
<summary>Mutex ile semafor farkı nedir?</summary>

Mutex aynı anda tek bir iş parçacığına izin verir ve genelde kilidi alan bırakır. Semafor bir sayaç tutar ve aynı anda N iş parçacığına izin verir; bağlantı havuzu gibi sınırlı kaynaklar için kullanılır. N = 1 olan semafor (ikili semafor) mutex'e benzer.

</details>

<details>
<summary>Deadlock'u nasıl önlersin? Bir yöntem söyle.</summary>

Kilitleri her zaman aynı genel sırada almak. Örneğin iki hesap arasında transfer yaparken her zaman önce küçük id'li hesabı kilitlemek; böylece döngüsel bekleme oluşamaz.

</details>

<details>
<summary>Thread-safe ne demek?</summary>

Bir sınıf ya da fonksiyonun, birden çok iş parçacığından aynı anda çağrıldığında da doğru çalışması. Paylaşılan durumu ya hiç tutmayarak (stateless, immutable), ya kilitle koruyarak ya da atomik işlemler kullanarak sağlanır.

</details>
