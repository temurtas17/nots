---
title: Normalizasyon, NoSQL ve önbellek
description: Tekrarı azaltmak için normal formlar, ne zaman denormalize edilir; SQL ile NoSQL, Redis ve önbellek stratejileri, ORM'in artıları ve eksileri.
order: 4
---

> **Kısaca:** **Normalizasyon**, aynı bilginin birden çok yerde tutulmasını önleyerek güncelleme hatalarını ortadan kaldırır: her bilgi tek bir yerde, tablolar anahtarlarla bağlı. **NoSQL** veritabanları esnek şema ve kolay yatay ölçekleme için ilişkisel garantilerin bir kısmından vazgeçer. **Redis** gibi bellek içi depolar en çok **önbellek** olarak kullanılır.

## Normalizasyon

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 236" role="img" aria-label="Solda normalize edilmemiş siparişler tablosu: Ayşe'nin adı ve telefonu iki satırda tekrar ediyor. Sağda iki tablo: müşteriler ve siparişler; siparişler müşteri kimliğiyle müşterilere bağlı.">
<text class="sans b sm" x="0" y="10">Önce: tek tablo</text>
<rect class="box" x="0" y="24" width="34" height="26"/><rect class="box" x="34" y="24" width="76" height="26"/><rect class="box" x="110" y="24" width="96" height="26"/><rect class="box" x="206" y="24" width="80" height="26"/>
<text class="c sm b" x="17" y="37">id</text><text class="c sm b" x="72" y="37">müşteri</text><text class="c sm b" x="158" y="37">telefon</text><text class="c sm b" x="246" y="37">ürün</text>
<rect class="box" x="0" y="50" width="34" height="26"/><rect class="box warm" x="34" y="50" width="76" height="26"/><rect class="box warm" x="110" y="50" width="96" height="26"/><rect class="box" x="206" y="50" width="80" height="26"/>
<text class="c sm" x="17" y="63">1</text><text class="c sm" x="72" y="63">Ayşe</text><text class="c sm" x="158" y="63">555 01 01</text><text class="c sm" x="246" y="63">Harita</text>
<rect class="box" x="0" y="76" width="34" height="26"/><rect class="box warm" x="34" y="76" width="76" height="26"/><rect class="box warm" x="110" y="76" width="96" height="26"/><rect class="box" x="206" y="76" width="80" height="26"/>
<text class="c sm" x="17" y="89">2</text><text class="c sm" x="72" y="89">Ayşe</text><text class="c sm" x="158" y="89">555 01 01</text><text class="c sm" x="246" y="89">Rapor</text>
<rect class="box" x="0" y="102" width="34" height="26"/><rect class="box" x="34" y="102" width="76" height="26"/><rect class="box" x="110" y="102" width="96" height="26"/><rect class="box" x="206" y="102" width="80" height="26"/>
<text class="c sm" x="17" y="115">3</text><text class="c sm" x="72" y="115">Can</text><text class="c sm" x="158" y="115">555 02 02</text><text class="c sm" x="246" y="115">Harita</text>
<text class="sm wrm sans" x="0" y="150">Ayşe telefonunu değiştirirse</text><text class="sm wrm sans" x="0" y="168">iki satır güncellenmeli; biri</text><text class="sm wrm sans" x="0" y="186">unutulursa veri çelişir.</text>
<text class="sans b sm" x="350" y="10">Sonra: iki tablo</text>
<text class="sm mut" x="562" y="37">musteriler</text>
<rect class="box hl" x="350" y="24" width="34" height="26"/><rect class="box" x="384" y="24" width="76" height="26"/><rect class="box" x="460" y="24" width="96" height="26"/><text class="c sm b" x="367" y="37">id</text><text class="c sm b" x="422" y="37">ad</text><text class="c sm b" x="508" y="37">telefon</text>
<rect class="box" x="350" y="50" width="34" height="26"/><rect class="box" x="384" y="50" width="76" height="26"/><rect class="box ok" x="460" y="50" width="96" height="26"/><text class="c sm" x="367" y="63">1</text><text class="c sm" x="422" y="63">Ayşe</text><text class="c sm" x="508" y="63">555 01 01</text>
<rect class="box" x="350" y="76" width="34" height="26"/><rect class="box" x="384" y="76" width="76" height="26"/><rect class="box" x="460" y="76" width="96" height="26"/><text class="c sm" x="367" y="89">2</text><text class="c sm" x="422" y="89">Can</text><text class="c sm" x="508" y="89">555 02 02</text>
<text class="sm mut" x="562" y="141">siparisler</text>
<rect class="box" x="350" y="128" width="34" height="26"/><rect class="box hl" x="384" y="128" width="96" height="26"/><rect class="box" x="480" y="128" width="76" height="26"/><text class="c sm b" x="367" y="141">id</text><text class="c sm b" x="432" y="141">musteri_id</text><text class="c sm b" x="518" y="141">ürün</text>
<rect class="box" x="350" y="154" width="34" height="26"/><rect class="box" x="384" y="154" width="96" height="26"/><rect class="box" x="480" y="154" width="76" height="26"/><text class="c sm" x="367" y="167">1</text><text class="c sm" x="432" y="167">1</text><text class="c sm" x="518" y="167">Harita</text>
<rect class="box" x="350" y="180" width="34" height="26"/><rect class="box" x="384" y="180" width="96" height="26"/><rect class="box" x="480" y="180" width="76" height="26"/><text class="c sm" x="367" y="193">2</text><text class="c sm" x="432" y="193">1</text><text class="c sm" x="518" y="193">Rapor</text>
<rect class="box" x="350" y="206" width="34" height="26"/><rect class="box" x="384" y="206" width="96" height="26"/><rect class="box" x="480" y="206" width="76" height="26"/><text class="c sm" x="367" y="219">3</text><text class="c sm" x="432" y="219">2</text><text class="c sm" x="518" y="219">Harita</text>
<path class="ln arr hl" d="M350 141 C 318 141, 318 37, 346 37"/>
<text class="l sm acc sans b" x="300" y="90">FK</text>
</svg>
</div>
<figcaption>Telefon artık tek bir yerde. siparisler.musteri_id, musteriler.id'yi gösteren yabancı anahtar.</figcaption>
</figure>

**Normal formlar** (ilk üçü yeterli):

1. **1NF:** Her hücrede **tek** değer. “urunler: Harita, Rapor” gibi listeli hücre yok; tekrar eden kolon grupları (`urun1`, `urun2`) yok.
2. **2NF:** 1NF + bileşik anahtarlı tablolarda her kolon anahtarın **tamamına** bağlı. (`siparis_kalemleri(siparis_id, urun_id, urun_adi)`: `urun_adi` sadece `urun_id`'ye bağlı → ürünler tablosuna taşınmalı.)
3. **3NF:** 2NF + anahtar olmayan kolonlar birbirine bağlı değil. (`musteriler(id, posta_kodu, ilce)`: `ilce`, `posta_kodu`'na bağlı → ayrı tablo.)

Kısa kural: *“Her kolon anahtara, anahtarın tamamına ve anahtardan başka hiçbir şeye bağlı olmamalı.”*

**Denormalizasyon:** Okumayı hızlandırmak için **bilerek** tekrar eklemek (ör. siparişe o anki ürün fiyatını ve müşteri adresini kopyalamak, raporlama için özet tablolar). Fiyat sonradan değişse bile eski sipariş eski fiyatla kalmalıdır; burada kopya aslında doğru modeldir.

## SQL mi, NoSQL mi?

| | İlişkisel (PostgreSQL, MySQL) | NoSQL |
|---|---|---|
| Şema | sabit, önceden tanımlı | esnek |
| İlişkiler | JOIN, yabancı anahtar | genelde gömülü veri ya da uygulamada birleştirme |
| Tutarlılık | güçlü, ACID | çoğu zaman “sonunda tutarlı” (eventual), ayarlanabilir |
| Ölçekleme | önce dikey; yatay için replikasyon/sharding emek ister | yatay ölçeklemeye göre tasarlanmış |
| Güçlü olduğu yer | ilişkili veri, raporlama, para, tutarlılık şart olan her şey | çok büyük hacim, esnek yapı, basit erişim kalıpları |

**NoSQL türleri:**

| Tür | Örnek | Ne için |
|---|---|---|
| Belge (document) | MongoDB, Firestore | JSON benzeri kayıtlar, ürün kataloğu, içerik |
| Anahtar-değer | **Redis**, DynamoDB | önbellek, oturum, sayaçlar |
| Geniş kolon | Cassandra | çok yüksek yazma hacmi, zaman serisi |
| Graf | Neo4j | ilişkilerin kendisi önemliyse (sosyal ağ, öneri) |

PostgreSQL'in `jsonb` kolonu, ilişkisel model içinde esnek alanlar tutmaya izin verir; çoğu durumda ayrı bir NoSQL veritabanına gerek bırakmaz.

## Redis ve önbellek

Redis veriyi **bellekte** tutar: okumalar milisaniyenin altında. Veri yapıları: string, hash, list, set, **sorted set** (lider tablosu), stream.

**Kullanım alanları:** önbellek, oturum deposu, hız sınırlama (`INCR` + `EXPIRE`), dağıtık kilit, basit kuyruk, pub/sub.

**Cache-aside (en yaygın desen):**

```js
async function projeGetir(id) {
  const anahtar = `proje:${id}`;
  const onbellek = await redis.get(anahtar);
  if (onbellek) return JSON.parse(onbellek);              // 1. önbellekte varsa dön (hit)
  const proje = await db.projeBul(id);                    // 2. yoksa veritabanından oku (miss)
  await redis.set(anahtar, JSON.stringify(proje), { EX: 300 }); // 3. 5 dakikalığına yaz
  return proje;
}
// Proje güncellenince: await redis.del(`proje:${id}`)  → önbelleği geçersiz kıl
```

- **TTL** (yaşam süresi) her önbellek kaydına konmalı; geçersiz kılma unutulsa bile veri sonsuza kadar eski kalmaz.
- **Geçersiz kılma** (invalidation) zordur: veri güncellenince önbellek silinmeli ya da güncellenmeli.
- **Cache stampede:** Popüler bir kaydın süresi dolunca yüzlerce istek aynı anda veritabanına koşar. Önlem: kilit, rastgele TTL, süre dolmadan arka planda yenileme.
- Diğer desenler: **write-through** (yazarken önbelleğe de yaz), **write-behind** (önce önbelleğe yaz, sonra toplu veritabanına).

## ORM: artı ve eksi

ORM (TypeORM, Prisma, Sequelize, Hibernate), tabloları nesnelere eşler.

- **Artı:** Hızlı geliştirme, tip güvenliği, migration yönetimi, varsayılan olarak parametreli sorgu (SQL injection'a karşı).
- **Eksi:** Üretilen SQL'i görmezsen **N+1** ve gereksiz kolon çekme gibi performans sorunları; karmaşık raporlarda ORM'le boğuşmak.
- Pratik denge: basit CRUD için ORM, raporlar ve ağır sorgular için ham SQL ya da sorgu kurucu. Her durumda üretilen SQL'i loglarda kontrol et.

## Kendini sına

<details>
<summary>Normalizasyonun dezavantajı ne?</summary>

Veri çok tabloya bölündüğü için okumak daha çok JOIN ister; çok büyük veride ve sık okunan raporlarda bu yavaşlayabilir. Bu yüzden yazma ağırlıklı (OLTP) sistemler normalize, okuma/rapor ağırlıklı (OLAP, veri ambarı) sistemler genelde denormalize tasarlanır.

</details>

<details>
<summary>Önbelleğe ne koyulmaz?</summary>

Anlık doğruluğun şart olduğu veri (bakiye, stok adedi; ya da çok kısa TTL ile), kullanıcıya özel veriyi kullanıcıya özel anahtar olmadan (başka kullanıcıya sızar), çok nadiren okunan veri (yer israfı) ve önbelleği doldurmaktan daha pahalıya geçersiz kılınan veri.

</details>

<details>
<summary>“Eventual consistency” ne demek?</summary>

Bir yazma hemen her kopyada görünmeyebilir, ama yeni yazma olmazsa **bir süre sonra** bütün kopyalar aynı değere ulaşır. Örnek: sosyal medyada beğeni sayısının farklı cihazlarda birkaç saniye farklı görünmesi. Para gibi alanlarda kabul edilmez. Bkz. [CAP teoremi](/sistem-tasarimi/kuyruklar-ve-mimari/).

</details>
