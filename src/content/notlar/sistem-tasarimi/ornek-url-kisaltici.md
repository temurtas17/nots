---
title: "Örnek tasarım: URL kısaltıcı"
description: Sistem tasarımı sorusunu adım adım çözmek; gereksinimler, kaba hesap, API, veri modeli, kısa kod üretimi, önbellek ve darboğazlar.
order: 3
---

> **Kısaca:** Sistem tasarımı sorusunda tek bir doğru cevap yoktur; **düşünme biçimin** ölçülür. Sıra hep aynı: **gereksinimleri netleştir → kaba hesap yap → API ve veri modelini çiz → üst düzey mimari → bir bileşende derine in → darboğazları ve takasları konuş.** Bu notta klasik “bit.ly tasarla” sorusu bu adımlarla çözülüyor.

## 1. Gereksinimleri netleştir (5 dk)

Hemen çizmeye başlama; sor:

- **İşlevsel:** Uzun URL'den kısa kod üretilecek; kısa koda gidince uzun URL'ye yönlendirilecek. Özel takma ad? Son kullanma tarihi? Tıklama istatistiği?
- **İşlevsel olmayan:** Yönlendirme **çok hızlı** olmalı (< 50 ms), sistem **hep ayakta** olmalı, kısa kodlar **tahmin edilememeli** mi?
- **Ölçek:** Ayda 100 milyon yeni link, okuma/yazma oranı 100:1.

## 2. Kaba hesap (back-of-the-envelope)

| | Hesap | Sonuç |
|---|---|---|
| Yazma | 100 M / ay ÷ (30 × 86.400 sn) | ~**40 / sn** |
| Okuma | 40 × 100 | ~**4.000 / sn** |
| 5 yıllık kayıt | 100 M × 12 × 5 | **6 milyar** link |
| Depolama | 6 milyar × ~500 bayt | ~**3 TB** |

**Sonuç:** Okuma ağırlıklı bir sistem → önbellek çok işe yarar. 3 TB tek bir veritabanı için büyük ama yönetilebilir.

**Kısa kod uzunluğu:** Base62 (`a-z`, `A-Z`, `0-9`) ile 7 karakter = 62⁷ ≈ **3,5 trilyon** olasılık. 6 milyar için fazlasıyla yeter.

## 3. API

```
POST /api/linkler        { "url": "https://...", "takmaAd"?: "...", "bitis"?: "..." }
  → 201 { "kod": "aZ3kP9q", "kisaUrl": "https://ks.lt/aZ3kP9q" }

GET /aZ3kP9q
  → 301 ya da 302, Location: https://...
```

**301 mi, 302 mi?** 301 (kalıcı) tarayıcıda önbelleğe alınır: sunucu yükü azalır ama sonraki tıklamaları **sayamazsın**. İstatistik isteniyorsa 302.

## 4. Veri modeli

```sql
CREATE TABLE linkler (
  kod        varchar(10) PRIMARY KEY,
  uzun_url   text NOT NULL,
  olusturan  bigint,
  olusturma  timestamptz DEFAULT now(),
  bitis      timestamptz
);
```

Erişim kalıbı basit (koda göre tek kayıt): anahtar-değer deposu da olur, ilişkisel veritabanı da.

## 5. Üst düzey mimari

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 196" role="img" aria-label="İstemci yük dengeleyiciye gelir, oradan API sunucularına. Okumada önce Redis önbelleğe bakılır, yoksa veritabanına. Yazmada kod üreticiden benzersiz kimlik alınır ve veritabanına yazılır. Tıklamalar kuyruğa atılıp analitik tarafından işlenir.">
<rect class="box" x="0" y="74" width="80" height="44" rx="8"/><text class="c sm b" x="40" y="96">İstemci</text>
<rect class="box hl" x="112" y="74" width="100" height="44" rx="8"/><text class="c sm" x="162" y="90">Yük</text><text class="c sm" x="162" y="106">dengeleyici</text>
<rect class="box" x="246" y="62" width="120" height="68" rx="8"/><text class="c sm b" x="306" y="88">API</text><text class="c sm mut" x="306" y="108">sunucuları</text>
<rect class="box warm" x="420" y="6" width="120" height="44" rx="8"/><text class="c sm" x="480" y="28">Redis önbellek</text>
<rect class="box hl" x="420" y="74" width="120" height="44" rx="8"/><text class="c sm" x="480" y="96">Veritabanı</text>
<rect class="box" x="420" y="142" width="120" height="44" rx="8"/><text class="c sm" x="480" y="164">Kod üretici</text>
<rect class="box ok" x="570" y="74" width="70" height="44" rx="8"/><text class="c sm" x="605" y="90">tıklama</text><text class="c sm" x="605" y="106">kuyruğu</text>
<line class="ln arr" x1="80" y1="96" x2="109" y2="96"/><line class="ln arr" x1="212" y1="96" x2="243" y2="96"/>
<line class="ln arr warm" x1="366" y1="76" x2="417" y2="32"/><text class="c sm wrm sans" x="378" y="40">1. önce</text>
<line class="ln arr hl" x1="366" y1="96" x2="417" y2="96"/><text class="c sm acc sans" x="392" y="82">2. yoksa</text>
<line class="ln arr" x1="366" y1="116" x2="417" y2="160"/><text class="c sm mut sans" x="374" y="156">yazma</text>
<path class="ln arr dash" d="M540 28 C 600 28, 605 40, 605 71"/>
</svg>
</div>
<figcaption>Okumaların çoğu önbellekten döner. Tıklama sayımı yönlendirmeyi yavaşlatmasın diye kuyruğa atılır.</figcaption>
</figure>

## 6. Derine in: kısa kod nasıl üretilir?

| Yöntem | Nasıl | Artı | Eksi |
|---|---|---|---|
| **Hash** | `base62(md5(url))[0..7]` | aynı URL aynı kodu alır | **çakışma** kontrolü ve yeniden deneme gerekir |
| **Sayaç + Base62** | benzersiz artan sayı → `base62(1000000) = "4c92"` | çakışma yok, kısa | sıralı, **tahmin edilebilir**; sayaç tek nokta olmamalı |
| **Rastgele** | 7 rastgele Base62 karakter | tahmin edilemez | nadir çakışma kontrolü (`INSERT ... ON CONFLICT`) |

**Dağıtık sayaç:** Her API sunucusu merkezi bir servisten **aralık** alır (ör. 1.000.000–1.999.999) ve kendi içinde sırayla kullanır; aralık bitince yenisini ister. Merkezi servise her linkte gidilmez; sunucu çökerse sadece aralığın bir kısmı boşa gider.

## 7. Darboğazlar ve takaslar

- **Önbellek:** Popüler linklerin çoğu okuması Redis'ten (LRU, TTL). %80 isabet bile veritabanı yükünü beşte bire indirir.
- **Veritabanı:** Okuma replikaları; büyüdükçe `kod` üzerinden sharding (kod dağılımı zaten rastgele).
- **Tıklama istatistiği:** Yönlendirmeyi yavaşlatmasın diye kuyruğa at, toplu işle.
- **Kötüye kullanım:** Hız sınırlama, zararlı URL kontrolü, CAPTCHA.
- **Süresi dolan linkler:** Okurken kontrol et, gece toplu temizle.

> **Mülakatta ipucu:** Her kararda **alternatifi ve takası** söyle: “302 seçiyorum çünkü istatistik istendi; bedeli sunucuya daha çok istek gelmesi, onu da önbellekle karşılıyorum.” Bilmediğin bir sayıyı uydurma; makul bir varsayım yap ve açıkça söyle.

## Benzer sorular için şablon

Aynı adımlar şu sorulara da uygulanır: **haber akışı** (fan-out on write / read), **sohbet uygulaması** (WebSocket, mesaj sırası, çevrimdışı teslim), **bildirim sistemi** (kuyruk, kanal başına worker, yeniden deneme), **dosya yükleme** (doğrudan nesne deposuna imzalı URL ile yükleme), **yakındaki yerler** (mekânsal indeks: PostGIS, geohash).

## Kendini sına

<details>
<summary>Aynı uzun URL'yi iki kişi kısaltırsa aynı kodu mu almalı?</summary>

Gereksinime bağlı. Aynı kod: depolama tasarrufu, ama istatistik ve son kullanma tarihi kişiye özel olamaz; uzun URL üzerinde indeks gerekir. Farklı kod: her kullanıcının kendi linki ve istatistiği. Çoğu gerçek ürün farklı kod verir.

</details>

<details>
<summary>Redis çökerse ne olur?</summary>

Sistem yavaşlar ama çalışmaya devam etmeli: okumalar doğrudan veritabanına gider. Bu ani yükü kaldırabilmesi için veritabanı kapasitesi ve replikalar planlanmalı; Redis'in kendisi de replika ile yedeklenmeli. Önbellek bir hızlandırıcıdır, tek doğruluk kaynağı değil.

</details>
