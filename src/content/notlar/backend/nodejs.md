---
title: Node.js nasıl çalışır?
description: Tek iş parçacığı, libuv ve thread pool, event loop aşamaları, CPU'yu bloklamak, worker ve cluster, stream'ler ve Express middleware zinciri.
order: 1
---

> **Kısaca:** Node.js, Chrome'un **V8** motoru üzerinde çalışan bir JavaScript çalışma ortamıdır. Kodun **tek iş parçacığında** çalışır, ama ağ ve dosya gibi I/O işlerini **libuv** aracılığıyla işletim sistemine ya da arka plandaki bir **thread pool**'a devreder. Bu yüzden çok sayıda eşzamanlı bağlantıyı az kaynakla taşır; ama **CPU'yu uzun süre meşgul eden** kod bütün sunucuyu durdurur.

## Mimari

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 180" role="img" aria-label="JavaScript kodu tek iş parçacığında V8'de çalışır. Beklemeli işleri libuv'deki event loop'a devreder. libuv ağ işlerini işletim sistemine, dosya ve kripto işlerini thread pool'a verir; bitince callback geri gelir.">
<rect class="box hl" x="0" y="44" width="160" height="90" rx="8"/><text class="c b" x="80" y="78">Senin kodun</text><text class="c sm mut" x="80" y="102">V8 · tek thread</text>
<rect class="box" x="220" y="10" width="206" height="164" rx="8"/><text class="c b" x="323" y="30">Event loop</text><text class="c sm mut" x="323" y="48">(libuv)</text>
<text class="sm l" x="236" y="76">1. timers</text><text class="sm l" x="236" y="96">2. pending callbacks</text><text class="sm l" x="236" y="116">3. poll (I/O)</text><text class="sm l" x="236" y="136">4. check (setImmediate)</text><text class="sm l" x="236" y="156">5. close</text>
<rect class="box warm" x="470" y="10" width="170" height="70" rx="8"/><text class="c b sm" x="555" y="34">Thread pool (4)</text><text class="c sm mut" x="555" y="56">dosya, crypto, zlib</text>
<rect class="box" x="470" y="104" width="170" height="70" rx="8"/><text class="c b sm" x="555" y="128">İşletim sistemi</text><text class="c sm mut" x="555" y="150">ağ soketleri</text>
<line class="ln arr" x1="160" y1="74" x2="216" y2="74"/><text class="c sm mut sans" x="190" y="62">devret</text>
<line class="ln arr hl" x1="216" y1="108" x2="164" y2="108"/><text class="c sm acc sans" x="190" y="126">callback</text>
<line class="ln arr" x1="426" y1="50" x2="466" y2="46"/><line class="ln arr" x1="426" y1="134" x2="466" y2="138"/>
</svg>
</div>
<figcaption>Bekleyen işler JavaScript iş parçacığını meşgul etmez; sadece sonuçları işlenirken kod çalışır.</figcaption>
</figure>

- **Ağ işleri** (HTTP, veritabanı bağlantısı) işletim sisteminin asenkron mekanizmalarıyla (epoll, kqueue, IOCP) beklenir; iş parçacığı harcamaz.
- **Dosya sistemi, `crypto.pbkdf2`, `zlib`, DNS çözümleme** libuv'nin **thread pool**'unda çalışır (varsayılan 4 iş parçacığı, `UV_THREADPOOL_SIZE` ile değişir).
- Her aşamadan sonra **microtask**'lar (Promise callback'leri) ve `process.nextTick` kuyruğu boşaltılır. `nextTick` Promise'lerden de önce çalışır; aşırı kullanımı event loop'u aç bırakır.

## Bloklamak: Node'un bir numaralı hatası

```js
app.get('/rapor', (req, res) => {
  const sonuc = agirHesap(10_000_000); // 3 saniye süren senkron döngü
  res.json(sonuc);                     // bu 3 saniyede sunucu BAŞKA HİÇBİR isteğe cevap veremez
});
```

Bloklayan şeyler: büyük döngüler, büyük `JSON.parse`/`JSON.stringify`, senkron dosya API'leri (`fs.readFileSync` istek içinde), karmaşık regex, şifre hash'ini senkron yapmak (`bcrypt.hashSync`).

**Çözümler:**

| Yöntem | Ne yapar | Ne zaman |
|---|---|---|
| **`worker_threads`** | aynı süreçte ayrı iş parçacığında JS çalıştırır | CPU yoğun hesap (görüntü işleme, büyük veri dönüştürme) |
| **`cluster`** / PM2 | her CPU çekirdeği için ayrı süreç, aynı portu paylaşır | bütün çekirdekleri kullanmak |
| **Kuyruk + ayrı servis** | işi kuyruğa at, başka bir süreç işlesin | uzun işler (rapor, e-posta) |
| İşi bölmek | `setImmediate` ile parçalara ayırmak | basit durumlar |

Konteyner dünyasında genelde `cluster` yerine **aynı uygulamadan birden çok konteyner** çalıştırılıp önüne yük dengeleyici konur.

## Stream'ler

Büyük veriyi **parça parça** işlemek için. 2 GB'lık dosyayı belleğe tamamen okumak yerine:

```js
import { createReadStream } from 'node:fs';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

app.get('/indir', async (req, res) => {
  res.setHeader('Content-Encoding', 'gzip');
  await pipeline(createReadStream('buyuk.csv'), createGzip(), res); // bellek sabit kalır
});
```

Dört tür: **Readable**, **Writable**, **Duplex** (ikisi birden, ör. soket), **Transform** (dönüştüren, ör. gzip). `pipeline`, hataları ve **backpressure**'ı (yazan taraf yavaşsa okuyanı bekletme) yönetir.

## Express ve middleware zinciri

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 140" role="img" aria-label="İstek sırasıyla loglama, kimlik kontrolü, doğrulama middleware'lerinden ve route handler'dan geçip cevaba dönüşüyor. Kimlik kontrolünde hata olursa hata yakalayıcıya gidiyor.">
<text class="l sm b sans" x="0" y="34">İstek</text>
<rect class="box" x="52" y="14" width="104" height="40" rx="6"/><text class="c sm" x="104" y="34">loglama</text>
<rect class="box hl" x="182" y="14" width="104" height="40" rx="6"/><text class="c sm" x="234" y="34">kimlik</text>
<rect class="box" x="312" y="14" width="104" height="40" rx="6"/><text class="c sm" x="364" y="34">doğrulama</text>
<rect class="box ok" x="442" y="14" width="120" height="40" rx="6"/><text class="c sm" x="502" y="34">route handler</text>
<text class="l sm b sans" x="592" y="34">Cevap</text>
<line class="ln arr" x1="40" y1="34" x2="49" y2="34"/><line class="ln arr" x1="156" y1="34" x2="179" y2="34"/><line class="ln arr" x1="286" y1="34" x2="309" y2="34"/><line class="ln arr" x1="416" y1="34" x2="439" y2="34"/><line class="ln arr" x1="562" y1="34" x2="588" y2="34"/>
<text class="c sm mut" x="168" y="70">next()</text><text class="c sm mut" x="298" y="70">next()</text><text class="c sm mut" x="428" y="70">next()</text>
<rect class="box bad" x="196" y="96" width="300" height="38" rx="6"/><text class="c sm" x="346" y="115">hata yakalayıcı (err, req, res, next)</text>
<line class="ln arr dash bad" x1="234" y1="54" x2="262" y2="93"/><text class="r sm badt sans" x="188" y="104">next(err)</text>
</svg>
</div>
</figure>

```js
app.use(express.json());                        // gövdeyi ayrıştır
app.use((req, res, next) => {                   // loglama
  const t = Date.now();
  res.on('finish', () => console.log(req.method, req.url, res.statusCode, Date.now() - t, 'ms'));
  next();                                       // zinciri devam ettir
});
app.get('/api/projeler/:id', kimlikGerekli, async (req, res) => {
  const proje = await db.projeBul(req.params.id);
  if (!proje) return res.status(404).json({ hata: 'Bulunamadı' });
  res.json(proje);
});
app.use((err, req, res, next) => {              // 4 parametre = hata yakalayıcı, en sonda
  console.error(err);
  res.status(500).json({ hata: 'Sunucu hatası' });
});
```

Middleware ya cevabı bitirir (`res.json`) ya da `next()` der. İkisini de yapmazsa istek **asılı kalır**.

## Kendini sına

<details>
<summary>Node.js tek iş parçacıklıysa nasıl binlerce isteği aynı anda karşılıyor?</summary>

İsteklerin çoğu zamanı **beklemekle** geçer (veritabanı, ağ). Node bu beklemeyi işletim sistemine devreder ve o sırada başka isteklerin kodunu çalıştırır. Eşzamanlılık (concurrency) vardır; paralellik (aynı anda iki JS satırı) yoktur. CPU yoğun işlerde bu avantaj kaybolur.

</details>

<details>
<summary>setImmediate, setTimeout(fn, 0) ve process.nextTick sırası?</summary>

`process.nextTick` mevcut işlem biter bitmez, Promise'lerden bile önce çalışır. `setTimeout(fn, 0)` timers aşamasında, `setImmediate` check aşamasında çalışır. Ana modülde ikisinin sırası garanti değildir; bir I/O callback'i içindeyse `setImmediate` her zaman önce çalışır.

</details>

<details>
<summary>Ortam değişkenleri ve gizli bilgiler nasıl yönetilir?</summary>

Gizli bilgiler (veritabanı şifresi, API anahtarı) koda ve depoya yazılmaz; ortam değişkeninden (`process.env`) okunur. Yerelde `.env` dosyası (`.gitignore`'da), canlıda platformun gizli bilgi yöneticisi (GitHub Secrets, Vault, bulut sağlayıcının secrets servisi) kullanılır. Uygulama açılışta gerekli değişkenler var mı diye kontrol etmeli.

</details>
