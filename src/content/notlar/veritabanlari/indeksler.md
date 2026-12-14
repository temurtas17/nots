---
title: İndeksler ve sorgu performansı
description: B-tree indeks nasıl çalışır, bileşik indekste sıra, indeksin maliyeti, EXPLAIN okumak, PostgreSQL indeks türleri ve N+1 problemi.
order: 2
---

> **Kısaca:** İndeks, kitabın arkasındaki **dizin** gibidir: bütün tabloyu taramak (O(n)) yerine sıralı bir ağaçta arayıp (O(log n)) satıra doğrudan gider. Okumayı hızlandırır ama her yazmada güncellenmesi gerektiği için **yazmayı yavaşlatır** ve yer kaplar. Varsayılan tür **B-tree**'dir.

## B-tree nasıl çalışır?

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 150" role="img" aria-label="B-tree: kökte 20 ve 40. 30 aranırken 20 ile 40 arasındaki ortadaki dala inilir ve yaprakta 30 bulunur. Yapraklar birbirine sıralı bağlıdır.">
<rect class="box hl" x="260" y="10" width="60" height="34"/><rect class="box hl" x="320" y="10" width="60" height="34"/>
<text class="c" x="290" y="27">20</text><text class="c" x="350" y="27">40</text>
<line class="ln" x1="262" y1="44" x2="86" y2="110"/><line class="ln hl" x1="320" y1="44" x2="320" y2="110"/><line class="ln" x1="378" y1="44" x2="554" y2="110"/>
<rect class="box" x="20" y="110" width="44" height="34"/><rect class="box" x="64" y="110" width="44" height="34"/><rect class="box" x="108" y="110" width="44" height="34"/>
<rect class="box" x="254" y="110" width="44" height="34"/><rect class="box ok" x="298" y="110" width="44" height="34"/><rect class="box" x="342" y="110" width="44" height="34"/>
<rect class="box" x="488" y="110" width="44" height="34"/><rect class="box" x="532" y="110" width="44" height="34"/><rect class="box" x="576" y="110" width="44" height="34"/>
<text class="c" x="42" y="127">5</text><text class="c" x="86" y="127">10</text><text class="c" x="130" y="127">15</text>
<text class="c" x="276" y="127">25</text><text class="c b" x="320" y="127">30</text><text class="c" x="364" y="127">35</text>
<text class="c" x="510" y="127">45</text><text class="c" x="554" y="127">50</text><text class="c" x="598" y="127">60</text>
<line class="ln arr dash" x1="152" y1="127" x2="251" y2="127"/><line class="ln arr dash" x1="386" y1="127" x2="485" y2="127"/>
<text class="r sm mut sans" x="168" y="66">&lt; 20</text><text class="l sm acc sans" x="328" y="76">20–40 arası</text><text class="l sm mut sans" x="472" y="66">&gt; 40</text>
</svg>
</div>
<figcaption>Yapraktaki her değer tablodaki satırın adresini tutar. Yapraklar sıralı bağlı olduğu için aralık sorguları hızlıdır.</figcaption>
</figure>

- Ağaç **çok dallıdır** (bir düğümde yüzlerce anahtar), bu yüzden milyonlarca satırda bile yükseklik 3–4'tür: birkaç disk okumasıyla bulunur.
- Yapraklar sıralı ve birbirine bağlı olduğu için `=`, `<`, `>`, `BETWEEN`, `ORDER BY` ve `LIKE 'abc%'` hızlanır.
- `LIKE '%abc'` (baştan joker), kolona fonksiyon uygulamak (`WHERE lower(eposta) = ...`) ve tür dönüşümü normal indeksi **kullanamaz**. Çözüm: ifade indeksi (`CREATE INDEX ON kullanicilar (lower(eposta))`).

## Bileşik (composite) indeks ve sıra

`CREATE INDEX ON siparisler (musteri_id, tarih);` telefon rehberi gibi önce `musteri_id`'ye, sonra `tarih`'e göre sıralıdır. **En soldaki önek kuralı:**

| Sorgu | İndeks kullanılır mı? |
|---|---|
| `WHERE musteri_id = 5` | ✓ |
| `WHERE musteri_id = 5 AND tarih > '2026-01-01'` | ✓ (en iyi durum) |
| `WHERE musteri_id = 5 ORDER BY tarih` | ✓ (sıralama da indeksten gelir) |
| `WHERE tarih > '2026-01-01'` | ✗ (soyadını bilmeden adla rehberde arama gibi) |

Genel kural: **eşitlik** kolonları önce, **aralık** kolonu sonra.

## İndeksin maliyeti: ne zaman ekleme?

- Her `INSERT`, `UPDATE`, `DELETE` ilgili bütün indeksleri de günceller. Çok indeks = yavaş yazma.
- **Seçiciliği düşük** kolonlar (ör. `aktif_mi` true/false, %90'ı true) tek başına indekste pek işe yaramaz; veritabanı zaten tabloyu taramayı seçer. (Ama `WHERE aktif_mi = false` sık soruluyorsa **kısmi indeks** işe yarar: `CREATE INDEX ... WHERE NOT aktif_mi`.)
- Küçük tablolarda (birkaç bin satır) tam tarama zaten hızlıdır.
- **Nereye eklenir?** WHERE, JOIN (yabancı anahtar kolonları!), ORDER BY'da sık geçen kolonlara. PostgreSQL yabancı anahtara **otomatik indeks koymaz**; birincil anahtara ve unique kısıta koyar.

## EXPLAIN okumak

```sql
EXPLAIN ANALYZE
SELECT * FROM siparisler WHERE musteri_id = 42 ORDER BY tarih DESC LIMIT 20;
```

| Planda görürsen | Anlamı |
|---|---|
| `Seq Scan` | bütün tablo tarandı; büyük tabloda ve az satır dönüyorsa indeks eksik olabilir |
| `Index Scan` | indeksten bulunup tabloya gidildi |
| `Index Only Scan` | gereken her şey indekste vardı, tabloya hiç gidilmedi (**kapsayan indeks**) |
| `Bitmap Heap Scan` | indeksle çok satır bulundu, toplu okundu |
| `Nested Loop / Hash Join / Merge Join` | JOIN yöntemleri |
| tahmin edilen ve gerçek satır sayısı çok farklı | istatistikler eski olabilir: `ANALYZE` |

## PostgreSQL indeks türleri

| Tür | Ne için |
|---|---|
| **B-tree** | varsayılan: eşitlik, aralık, sıralama |
| **Hash** | sadece eşitlik |
| **GIN** | bir değerin “içindekiler”: `jsonb`, diziler, tam metin arama |
| **GiST** | geometri ve aralıklar: **PostGIS** mekânsal sorguları (`ST_Intersects`, “bu alanın içindeki noktalar”) |
| **BRIN** | çok büyük, doğal sıralı tablolar (zaman serisi, log) için çok küçük indeks |

> **CBS ipucu:** PostGIS'te geometri kolonuna `CREATE INDEX ON parseller USING GIST (geom);` konmazsa mekânsal sorgular her seferinde bütün tabloyu tarar.

## N+1 sorgu problemi

ORM ile sık yapılan hata: 1 sorguyla 100 proje çekilir, sonra döngüde her projenin sahibi için ayrı sorgu atılır: toplam **101 sorgu**.

```js
const projeler = await db.query('SELECT * FROM projeler LIMIT 100');
for (const p of projeler) {
  p.sahip = await db.query('SELECT * FROM kullanicilar WHERE id = $1', [p.sahip_id]); // 100 kez!
}
```

Çözüm: tek sorguda **JOIN**, ya da id'leri toplayıp **tek `IN` sorgusu** (`WHERE id = ANY($1)`), ORM'de “eager loading” (`include`, `relations`). Sorgu loglarında aynı sorgunun art arda yüzlerce kez geçmesi N+1'in işaretidir.

## Kendini sına

<details>
<summary>Her kolona indeks koysak ne olur?</summary>

Okumalar biraz hızlanabilir ama her yazma işlemi bütün indeksleri günceller, disk ve bellek kullanımı artar, planlayıcının işi zorlaşır. İndeksler gerçek sorgu kalıplarına göre, ölçerek eklenmeli; kullanılmayanlar (`pg_stat_user_indexes`) silinmeli.

</details>

<details>
<summary>Clustered ve non-clustered indeks farkı?</summary>

Clustered indekste tablonun kendisi indeks sırasına göre fiziksel olarak dizilir; tabloda tek bir tane olabilir (MySQL InnoDB'de birincil anahtar böyledir). Non-clustered indeks ayrı bir yapıdır ve satırın adresini tutar. PostgreSQL'de bütün indeksler ayrı yapıdır; `CLUSTER` komutu tabloyu bir kez sıralar ama sonraki yazmalarda korumaz.

</details>

<details>
<summary>Sorgu yavaş. Adım adım ne yaparsın?</summary>

1) Hangi sorgu ve ne sıklıkla? (log, `pg_stat_statements`) 2) `EXPLAIN ANALYZE` ile planı oku: Seq Scan, yanlış satır tahmini, pahalı sıralama var mı? 3) Uygun indeksi ekle ya da sorguyu düzelt (gereksiz kolonlar, fonksiyonlu WHERE, N+1). 4) Tekrar ölç. 5) Hâlâ yavaşsa önbellek, özet tablo (materialized view) ya da sayfalama.

</details>
