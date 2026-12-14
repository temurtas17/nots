---
title: Transaction, ACID ve kilitler
description: Ya hep ya hiç; ACID'in dört harfi, izolasyon seviyeleri ve anomaliler, iyimser ve kötümser kilitleme, MVCC ve deadlock.
order: 3
---

> **Kısaca:** **Transaction**, birden çok işlemi tek bir bütün gibi çalıştırır: ya **hepsi** kalıcı olur (`COMMIT`) ya da **hiçbiri** (`ROLLBACK`). ACID bu garantinin dört özelliğidir. Aynı anda çalışan transaction'ların birbirini ne kadar göreceğini **izolasyon seviyesi** belirler.

## Klasik örnek: para transferi

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 140" role="img" aria-label="BEGIN, A hesabından 100 düş, B hesabına 100 ekle, COMMIT. B adımında hata olursa ROLLBACK ile her şey geri alınır.">
<rect class="box" x="0" y="20" width="80" height="36" rx="6"/><text class="c sm" x="40" y="38">BEGIN</text>
<rect class="box hl" x="110" y="20" width="130" height="36" rx="6"/><text class="c sm" x="175" y="38">A: bakiye − 100</text>
<rect class="box hl" x="270" y="20" width="130" height="36" rx="6"/><text class="c sm" x="335" y="38">B: bakiye + 100</text>
<rect class="box ok" x="430" y="20" width="100" height="36" rx="6"/><text class="c sm b" x="480" y="38">COMMIT</text>
<line class="ln arr" x1="80" y1="38" x2="107" y2="38"/><line class="ln arr" x1="240" y1="38" x2="267" y2="38"/><line class="ln arr" x1="400" y1="38" x2="427" y2="38"/>
<text class="l sm mut sans" x="540" y="32">ikisi birden</text><text class="l sm mut sans" x="540" y="48">kalıcı olur</text>
<line class="ln arr dash bad" x1="335" y1="56" x2="335" y2="92"/><text class="l sm badt sans" x="343" y="74">hata / elektrik kesildi</text>
<rect class="box bad" x="270" y="96" width="130" height="36" rx="6"/><text class="c sm b" x="335" y="114">ROLLBACK</text>
<text class="l sm mut sans" x="410" y="114">A'dan düşülen 100 de geri alınır</text>
</svg>
</div>
</figure>

```sql
BEGIN;
UPDATE hesaplar SET bakiye = bakiye - 100 WHERE id = 1;
UPDATE hesaplar SET bakiye = bakiye + 100 WHERE id = 2;
COMMIT;   -- arada hata olursa: ROLLBACK
```

Transaction olmasaydı, iki UPDATE arasında sunucu çökerse 100 lira kaybolurdu.

## ACID

| Harf | Anlamı | Örnekte |
|---|---|---|
| **A**tomicity (bölünmezlik) | ya hepsi ya hiçbiri | iki UPDATE birlikte |
| **C**onsistency (tutarlılık) | kısıtlar (FK, CHECK, UNIQUE) her zaman sağlanır | `CHECK (bakiye >= 0)` ihlal edilirse transaction reddedilir |
| **I**solation (yalıtım) | eşzamanlı transaction'lar birbirinin yarım halini görmez | transfer sürerken başkası “ara” bakiyeyi görmez |
| **D**urability (kalıcılık) | COMMIT edilen veri çökmeden sonra da durur | diske yazılan WAL (write-ahead log) sayesinde |

## İzolasyon seviyeleri ve anomaliler

Önce anomaliler:

- **Dirty read:** Başka transaction'ın henüz COMMIT etmediği (geri alınabilecek) veriyi okumak.
- **Non-repeatable read:** Aynı satırı iki kez okuyorsun, arada biri güncelleyip COMMIT ettiği için farklı değer geliyor.
- **Phantom read:** Aynı koşulla iki kez sorgu atıyorsun, arada biri satır eklediği için ikinci seferde yeni (“hayalet”) satırlar geliyor.
- **Lost update:** İki transaction aynı değeri okuyup üzerine yazıyor; birinin güncellemesi kayboluyor.

| Seviye | Dirty read | Non-repeatable read | Phantom |
|---|---|---|---|
| Read Uncommitted | olabilir | olabilir | olabilir |
| **Read Committed** (PostgreSQL varsayılanı) | ✗ | olabilir | olabilir |
| **Repeatable Read** (MySQL varsayılanı) | ✗ | ✗ | olabilir* |
| **Serializable** | ✗ | ✗ | ✗ |

\* PostgreSQL'de Repeatable Read anlık görüntü (snapshot) kullandığı için phantom da oluşmaz. PostgreSQL'de Read Uncommitted, Read Committed gibi davranır.

Seviye yükseldikçe güvenlik artar, **eşzamanlılık düşer**: Serializable'da çakışan transaction'lardan biri hata alır ve **yeniden denenmesi** gerekir.

## Kötümser ve iyimser kilitleme

“Lost update” (aynı kaydı iki kişi aynı anda düzenliyor) için iki yaklaşım:

**Kötümser (pessimistic):** “Çakışma olacak, baştan kilitle.”

```sql
BEGIN;
SELECT * FROM stok WHERE urun_id = 7 FOR UPDATE;  -- satır kilitlenir, diğerleri bekler
UPDATE stok SET adet = adet - 1 WHERE urun_id = 7;
COMMIT;
```

**İyimser (optimistic):** “Çakışma nadir, yazarken kontrol et.” Satırda bir `surum` kolonu tutulur:

```sql
UPDATE projeler SET ad = 'Yeni ad', surum = surum + 1
WHERE id = 42 AND surum = 3;   -- 0 satır güncellendiyse biri senden önce değiştirmiş → 409 Conflict
```

| | Kötümser | İyimser |
|---|---|---|
| Ne zaman | çakışma sık, kayıp pahalı (stok, bilet, para) | çakışma nadir (form düzenleme) |
| Maliyet | bekleme, deadlock riski | çakışmada yeniden deneme |

> **Basit sayaçlar için** kilit bile gerekmez: `UPDATE stok SET adet = adet - 1 WHERE urun_id = 7 AND adet > 0` tek ifadede **atomiktir**. Okuyup uygulamada hesaplayıp geri yazmak (`adet = 9`) ise lost update'e açıktır.

## MVCC

PostgreSQL (ve çoğu modern veritabanı), satırın **birden çok sürümünü** tutar (Multi-Version Concurrency Control). Her transaction kendi başladığı andaki tutarlı görüntüyü görür. Kazanç: **okuyanlar yazanları, yazanlar okuyanları beklemez**. Bedeli: eski sürümlerin temizlenmesi gerekir (PostgreSQL'de `VACUUM`, otomatik çalışır).

## Deadlock

T1 önce A satırını, sonra B'yi kilitlemek ister; T2 önce B'yi, sonra A'yı. İkisi de birbirini sonsuza kadar bekler. Veritabanı bunu fark eder ve **birini iptal eder** (hata döner). Önlem: kilitleri **her zaman aynı sırayla** al (ör. id'ye göre), transaction'ları kısa tut, transaction içinde kullanıcı ya da ağ beklemesi yapma. Bkz. [eşzamanlılık sorunları](/isletim-sistemi/eszamanlilik-sorunlari/).

## Kendini sına

<details>
<summary>Transaction içinde dış bir API'ye (ör. ödeme servisi) istek atmak neden kötü fikir?</summary>

Transaction ağ cevabını beklerken kilitleri tutar; diğer işlemler bekler. Ayrıca dış çağrı geri alınamaz: ödeme alındıktan sonra veritabanı ROLLBACK olursa tutarsızlık oluşur. Çözüm: transaction'ı kısa tut; dış çağrıları önce ya da sonra yap, “outbox” deseniyle olayları güvenle yayınla, gerekirse telafi edici işlem (saga) kullan.

</details>

<details>
<summary>Bir bilet satış sisteminde son koltuğu iki kişi aynı anda alırsa ne olur, nasıl önlersin?</summary>

“Okuyup boş görüp yazma” yarışı iki satışa yol açar. Önlemler: `SELECT ... FOR UPDATE` ile koltuk satırını kilitlemek; koşullu tek ifadeli güncelleme (`UPDATE koltuk SET sahibi = $1 WHERE id = $2 AND sahibi IS NULL`, 0 satırsa dolu); ya da `UNIQUE (etkinlik_id, koltuk_no)` kısıtı ile ikinci eklemeyi veritabanına reddettirmek.

</details>

<details>
<summary>Durability nasıl sağlanır?</summary>

Değişiklik önce sıralı bir günlüğe (WAL / redo log) yazılıp diske zorlanır (fsync), sonra COMMIT başarılı sayılır. Çökme sonrası veritabanı günlüğü tekrar oynatarak tutarlı duruma döner. Ek olarak yedekleme ve replikasyon, diskin kendisi bozulursa veriyi korur.

</details>
