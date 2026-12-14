---
title: SQL temelleri ve JOIN'ler
description: Anahtarlar, JOIN türleri, GROUP BY ve HAVING, sorgunun çalışma sırası, alt sorgu, CTE, pencere fonksiyonları ve klasik SQL soruları.
order: 1
---

> **Kısaca:** İlişkisel veritabanı veriyi **tablolarda** tutar ve tabloları **anahtarlarla** bağlar. JOIN, tabloları bu anahtarlar üzerinden birleştirir: **INNER** sadece eşleşenleri, **LEFT** soldakilerin hepsini getirir. Sorgu yazıldığı sırayla değil **FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY** sırasıyla çalışır.

## Anahtarlar

- **Birincil anahtar (primary key):** Satırı benzersiz tanımlar, boş olamaz. Genelde `id` (otomatik artan sayı ya da UUID).
- **Yabancı anahtar (foreign key):** Başka tablonun birincil anahtarını gösterir: `siparisler.musteri_id → musteriler.id`. Veritabanı, olmayan bir müşteriye sipariş eklenmesini engeller (**referans bütünlüğü**).
- **Benzersiz (unique)**, **NOT NULL**, **CHECK** kısıtları: kuralları veritabanının kendisi korur.

## JOIN türleri

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 140" role="img" aria-label="Dört Venn şeması. INNER JOIN sadece kesişimi, LEFT JOIN soldaki dairenin tamamını, RIGHT JOIN sağdakinin tamamını, FULL JOIN ikisinin birleşimini alır.">
<defs><clipPath id="venn-a"><circle cx="55" cy="50" r="38"/></clipPath></defs>
<g>
<circle cx="105" cy="50" r="38" clip-path="url(#venn-a)" class="box hl" style="stroke:none"/>
<circle class="ln" cx="55" cy="50" r="38"/><circle class="ln" cx="105" cy="50" r="38"/>
<text class="c sm b" x="40" y="50">A</text><text class="c sm b" x="120" y="50">B</text>
<text class="c sm b" x="80" y="110">INNER JOIN</text><text class="c sm mut sans" x="80" y="128">sadece eşleşenler</text>
</g>
<g transform="translate(160 0)">
<circle cx="55" cy="50" r="38" class="box hl" style="stroke:none"/>
<circle class="ln" cx="55" cy="50" r="38"/><circle class="ln" cx="105" cy="50" r="38"/>
<text class="c sm b" x="40" y="50">A</text><text class="c sm b" x="120" y="50">B</text>
<text class="c sm b" x="80" y="110">LEFT JOIN</text><text class="c sm mut sans" x="80" y="128">A'nın hepsi</text>
</g>
<g transform="translate(320 0)">
<circle cx="105" cy="50" r="38" class="box hl" style="stroke:none"/>
<circle class="ln" cx="55" cy="50" r="38"/><circle class="ln" cx="105" cy="50" r="38"/>
<text class="c sm b" x="40" y="50">A</text><text class="c sm b" x="120" y="50">B</text>
<text class="c sm b" x="80" y="110">RIGHT JOIN</text><text class="c sm mut sans" x="80" y="128">B'nin hepsi</text>
</g>
<g transform="translate(480 0)">
<circle cx="55" cy="50" r="38" class="box hl" style="stroke:none"/><circle cx="105" cy="50" r="38" class="box hl" style="stroke:none"/>
<circle class="ln" cx="55" cy="50" r="38"/><circle class="ln" cx="105" cy="50" r="38"/>
<text class="c sm b" x="40" y="50">A</text><text class="c sm b" x="120" y="50">B</text>
<text class="c sm b" x="80" y="110">FULL JOIN</text><text class="c sm mut sans" x="80" y="128">ikisinin hepsi</text>
</g>
</svg>
</div>
<figcaption>Eşleşmeyen satırların karşı taraftaki kolonları NULL gelir.</figcaption>
</figure>

```sql
-- Her müşteri ve sipariş sayısı; hiç siparişi olmayanlar da 0 ile gelsin
SELECT m.ad, COUNT(s.id) AS siparis_sayisi
FROM musteriler m
LEFT JOIN siparisler s ON s.musteri_id = m.id
GROUP BY m.id, m.ad
ORDER BY siparis_sayisi DESC;
```

- `INNER JOIN` kullansaydık siparişi olmayan müşteriler hiç gelmezdi.
- `COUNT(*)` değil `COUNT(s.id)`: LEFT JOIN'de eşleşmeyen satırda `s.id` NULL'dır ve sayılmaz, sonuç 0 olur.
- **Hiç siparişi olmayanları bul:** `LEFT JOIN ... WHERE s.id IS NULL` (ya da `NOT EXISTS`).
- **CROSS JOIN:** Her satırı her satırla eşler (kartezyen çarpım); bilerek kullanılmazsa sorun işaretidir. **SELF JOIN:** Tabloyu kendisiyle birleştirmek (çalışan ve yöneticisi aynı tablodaysa).

## Sorgunun çalışma sırası

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 74" role="img" aria-label="Mantıksal çalışma sırası: FROM ve JOIN, WHERE, GROUP BY, HAVING, SELECT, ORDER BY, LIMIT.">
<rect class="box hl" x="0" y="10" width="78" height="36" rx="6"/><text class="c sm" x="39" y="28">FROM/JOIN</text>
<rect class="box" x="90" y="10" width="78" height="36" rx="6"/><text class="c sm" x="129" y="28">WHERE</text>
<rect class="box" x="180" y="10" width="78" height="36" rx="6"/><text class="c sm" x="219" y="28">GROUP BY</text>
<rect class="box" x="270" y="10" width="78" height="36" rx="6"/><text class="c sm" x="309" y="28">HAVING</text>
<rect class="box warm" x="360" y="10" width="78" height="36" rx="6"/><text class="c sm" x="399" y="28">SELECT</text>
<rect class="box" x="450" y="10" width="78" height="36" rx="6"/><text class="c sm" x="489" y="28">ORDER BY</text>
<rect class="box" x="540" y="10" width="78" height="36" rx="6"/><text class="c sm" x="579" y="28">LIMIT</text>
<line class="ln arr" x1="78" y1="28" x2="88" y2="28"/><line class="ln arr" x1="168" y1="28" x2="178" y2="28"/><line class="ln arr" x1="258" y1="28" x2="268" y2="28"/><line class="ln arr" x1="348" y1="28" x2="358" y2="28"/><line class="ln arr" x1="438" y1="28" x2="448" y2="28"/><line class="ln arr" x1="528" y1="28" x2="538" y2="28"/>
<text class="c sm mut" x="39" y="64">1</text><text class="c sm mut" x="129" y="64">2</text><text class="c sm mut" x="219" y="64">3</text><text class="c sm mut" x="309" y="64">4</text><text class="c sm mut" x="399" y="64">5</text><text class="c sm mut" x="489" y="64">6</text><text class="c sm mut" x="579" y="64">7</text>
</svg>
</div>
<figcaption>SELECT beşinci sırada çalışır: orada verilen takma ad WHERE'de kullanılamaz ama ORDER BY'da kullanılabilir.</figcaption>
</figure>

**WHERE ile HAVING farkı:** WHERE **satırları** gruplamadan önce eler; HAVING **grupları** gruplamadan sonra eler. Toplama fonksiyonu (`COUNT`, `SUM`, `AVG`) içeren koşul HAVING'e yazılır:

```sql
SELECT il, COUNT(*) AS proje
FROM projeler
WHERE durum = 'aktif'          -- önce satırlar elenir
GROUP BY il
HAVING COUNT(*) >= 3;          -- sonra gruplar
```

## Alt sorgu, CTE ve pencere fonksiyonları

```sql
-- CTE (WITH): okunabilir, adım adım sorgu
WITH aylik AS (
  SELECT date_trunc('month', tarih) AS ay, SUM(tutar) AS ciro
  FROM siparisler GROUP BY 1
)
SELECT ay, ciro,
       ciro - LAG(ciro) OVER (ORDER BY ay) AS onceki_aya_gore   -- pencere fonksiyonu
FROM aylik;
```

**Pencere fonksiyonları** (`OVER`), GROUP BY gibi satırları **birleştirmeden** grup üzerinde hesap yapar: `ROW_NUMBER()`, `RANK()`, `LAG/LEAD`, kümülatif `SUM() OVER (ORDER BY ...)`. “Her kategorideki en pahalı 3 ürün” gibi sorularda kullanılır:

```sql
SELECT * FROM (
  SELECT u.*, ROW_NUMBER() OVER (PARTITION BY kategori ORDER BY fiyat DESC) AS sira
  FROM urunler u
) t WHERE sira <= 3;
```

## Klasik SQL soruları

```sql
-- İkinci en yüksek maaş
SELECT MAX(maas) FROM calisanlar WHERE maas < (SELECT MAX(maas) FROM calisanlar);
-- ya da: SELECT DISTINCT maas FROM calisanlar ORDER BY maas DESC OFFSET 1 LIMIT 1;

-- Tekrar eden e-postalar
SELECT eposta, COUNT(*) FROM kullanicilar GROUP BY eposta HAVING COUNT(*) > 1;

-- Yöneticisinden çok kazanan çalışanlar (self join)
SELECT c.ad FROM calisanlar c
JOIN calisanlar y ON y.id = c.yonetici_id
WHERE c.maas > y.maas;
```

## Kendini sına

<details>
<summary>NULL ile karşılaştırma neden beklenmedik sonuç verir?</summary>

NULL “bilinmiyor” demektir; `NULL = NULL` sonucu true değil NULL'dır ve WHERE onu eler. `IS NULL` / `IS NOT NULL` kullanılır. `NOT IN (alt sorgu)` alt sorguda tek bir NULL varsa hiç satır döndürmez; bu yüzden `NOT EXISTS` daha güvenlidir.

</details>

<details>
<summary>DELETE, TRUNCATE ve DROP farkı?</summary>

DELETE satırları (WHERE ile seçerek) siler, transaction içinde geri alınabilir, tetikleyiciler çalışır. TRUNCATE tablonun bütün satırlarını hızla boşaltır, yapı kalır. DROP tabloyu yapısıyla birlikte tamamen kaldırır.

</details>

<details>
<summary>UNION ile UNION ALL farkı?</summary>

İkisi de iki sorgunun sonucunu alt alta ekler. UNION tekrar eden satırları kaldırır (sıralama/hash maliyeti var), UNION ALL hepsini olduğu gibi döner ve daha hızlıdır. Tekrar olamayacağını biliyorsan UNION ALL.

</details>
