---
title: Kuyruklar, mikroservisler ve CAP
description: Mesaj kuyrukları ve pub/sub, en az bir kez teslim ve idempotency; monolit ile mikroservis; CAP teoremi ve tutarlılık modelleri.
order: 2
---

> **Kısaca:** Uzun ya da güvenilmez işleri isteğin içinde yapmak yerine bir **kuyruğa** atıp arka planda işlemek, sistemi hızlı ve dayanıklı yapar. **Mikroservisler** ekipleri ve bileşenleri bağımsızlaştırır ama dağıtık sistemin zorluklarını getirir. **CAP** teoremi: ağ bölündüğünde ya **tutarlılıktan** ya **erişilebilirlikten** vazgeçmek gerekir.

## Mesaj kuyruğu

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 150" role="img" aria-label="API isteği alır, işi kuyruğa ekler ve kullanıcıya hemen cevap verir. Üç worker kuyruktan iş alıp işler.">
<rect class="box hl" x="0" y="50" width="120" height="50" rx="8"/><text class="c sm b" x="60" y="68">API</text><text class="c sm mut" x="60" y="86">üretici</text>
<rect class="box" x="170" y="45" width="250" height="60" rx="8"/><text class="c sm mut sans" x="295" y="34">kuyruk (RabbitMQ, SQS, BullMQ)</text>
<rect class="box warm" x="184" y="58" width="50" height="34" rx="4"/><rect class="box warm" x="244" y="58" width="50" height="34" rx="4"/><rect class="box warm" x="304" y="58" width="50" height="34" rx="4"/><rect class="box warm" x="364" y="58" width="44" height="34" rx="4"/>
<text class="c sm" x="209" y="75">iş 4</text><text class="c sm" x="269" y="75">iş 3</text><text class="c sm" x="329" y="75">iş 2</text><text class="c sm" x="386" y="75">iş 1</text>
<rect class="box ok" x="480" y="6" width="150" height="38" rx="6"/><text class="c sm" x="555" y="25">worker 1</text>
<rect class="box ok" x="480" y="56" width="150" height="38" rx="6"/><text class="c sm" x="555" y="75">worker 2</text>
<rect class="box ok" x="480" y="106" width="150" height="38" rx="6"/><text class="c sm" x="555" y="125">worker 3</text>
<line class="ln arr" x1="120" y1="75" x2="167" y2="75"/>
<line class="ln arr" x1="420" y1="70" x2="477" y2="28"/><line class="ln arr" x1="420" y1="75" x2="477" y2="75"/><line class="ln arr" x1="420" y1="80" x2="477" y2="122"/>
<text class="l sm mut sans" x="0" y="130">Kullanıcıya hemen</text><text class="l sm mut sans" x="0" y="146">“202 Accepted” dönülür.</text>
</svg>
</div>
</figure>

**Ne kazandırır?**

- **Hızlı cevap:** Rapor üretme, e-posta, görüntü işleme gibi işler isteği bekletmez.
- **Yük tamponu:** Ani yoğunlukta işler kuyrukta birikir, worker'lar kendi hızında işler; sistem çökmez.
- **Dayanıklılık:** Worker çökerse iş kuyrukta kalır, başka worker alır. Başarısız işler **yeniden denenir**, sürekli başarısız olanlar **dead letter queue**'ya gider.
- **Gevşek bağlılık:** Üretici, işi kimin yapacağını bilmez.

**Kuyruk ile pub/sub farkı:** Kuyrukta her mesajı **tek bir** tüketici işler (iş dağıtımı). Pub/sub'da (Kafka topic, Redis pub/sub) her mesaj **bütün abonelere** gider (olay yayını: “sipariş oluşturuldu” → fatura servisi, stok servisi, bildirim servisi).

> **Teslim garantisi:** Çoğu sistem **en az bir kez** (at-least-once) teslim eder: ağ hatasında aynı mesaj iki kez gelebilir. Bu yüzden tüketiciler **idempotent** olmalı: mesaj kimliğini kaydet, aynısı gelirse atla. “Tam olarak bir kez” pratikte idempotency ile sağlanır.

## Monolit mi, mikroservis mi?

| | Monolit | Mikroservis |
|---|---|---|
| Yapı | tek uygulama, tek dağıtım | her yetenek ayrı servis, ayrı dağıtım |
| Başlangıç hızı | **hızlı** | yavaş (altyapı, iletişim) |
| Ölçekleme | bütün uygulama birlikte | servis bazında |
| Ekip | küçük/orta ekip | çok sayıda bağımsız ekip |
| Servisler arası çağrı | fonksiyon çağrısı | **ağ** (gecikme, hata, sürüm uyumu) |
| Veri | tek veritabanı, kolay transaction | servis başına veritabanı, dağıtık tutarlılık zor |
| İzleme ve hata ayıklama | kolay | dağıtık iz sürme (tracing) gerekir |

Yaygın öneri: **İyi modüllere ayrılmış bir monolitle başla** (modular monolith); belirli bir parça gerçekten bağımsız ölçeklenmesi ya da ayrı ekip tarafından yönetilmesi gerektiğinde onu ayır.

**Mikroservis dünyasının terimleri:** API gateway (tek giriş noktası: yönlendirme, kimlik, hız sınırı), servis keşfi, devre kesici (circuit breaker: sürekli hata veren servise istek atmayı bir süre kes), saga (birden çok servise yayılan işlemde adım adım ilerleme ve hata olursa telafi edici işlemler).

## CAP teoremi

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 210" role="img" aria-label="Üçgenin köşelerinde Tutarlılık, Erişilebilirlik ve Bölünme toleransı. Sağ kenar CP, alt kenar AP, sol kenar CA. Ağ bölündüğünde CP ya da AP seçilmek zorunda.">
<polygon points="320,30 160,186 480,186" class="box" style="fill:none"/>
<circle class="box hl" cx="320" cy="30" r="24"/><text class="c b" x="320" y="30">C</text>
<circle class="box warm" cx="160" cy="186" r="24"/><text class="c b" x="160" y="186">A</text>
<circle class="box ok" cx="480" cy="186" r="24"/><text class="c b" x="480" y="186">P</text>
<text class="l sm sans" x="352" y="26">Tutarlılık: herkes en son</text><text class="l sm sans" x="352" y="44">yazılan değeri görür</text>
<text class="r sm sans" x="128" y="180">Erişilebilirlik: her istek</text><text class="r sm sans" x="128" y="198">cevap alır</text>
<text class="l sm sans" x="512" y="180">Bölünme toleransı:</text><text class="l sm sans" x="512" y="198">ağ koparsa da çalışır</text>
<text class="c sm b acc" x="452" y="98">CP</text><text class="c sm mut sans" x="468" y="116">banka, stok</text>
<text class="c sm b wrm" x="320" y="146">AP</text><text class="c sm mut sans" x="320" y="164">sosyal akış</text>
<text class="c sm b mut" x="204" y="104">CA</text><text class="c sm mut sans" x="184" y="122">tek sunucu</text>
</svg>
</div>
<figcaption>Dağıtık sistemde ağ bölünmesi (P) kaçınılmazdır; asıl seçim bölünme anında C ile A arasındadır.</figcaption>
</figure>

- **CP:** Bölünme sırasında tutarsız cevap vermektense **hata döner ya da bekletir**. Para, stok, rezervasyon.
- **AP:** Bölünme sırasında **cevap vermeye devam eder**, ama eski veri olabilir; bölünme bitince veriler uzlaştırılır (**eventual consistency**). Beğeni sayısı, sosyal akış, ürün yorumları.
- Bölünme yokken de bir seçim vardır (PACELC): **gecikme mi, tutarlılık mı?** Her yazmayı bütün kopyaların onaylamasını beklemek tutarlıdır ama yavaştır.

## Kendini sına

<details>
<summary>Kullanıcı “Rapor oluştur”a bastı, rapor 2 dakika sürüyor. Nasıl tasarlarsın?</summary>

İstek bir iş kaydı oluşturup kuyruğa ekler ve hemen `202 Accepted` ile iş kimliğini döner. Worker raporu üretip dosyayı nesne deposuna koyar, iş durumunu “tamamlandı” yapar. İstemci durumu sorgular (polling) ya da WebSocket/SSE/e-posta ile haber alır. Hata olursa iş yeniden denenir; kullanıcı aynı raporu iki kez isterse idempotency anahtarıyla tek iş açılır.

</details>

<details>
<summary>Mikroservislerde iki servis aynı veritabanı tablosunu kullanabilir mi?</summary>

Teknik olarak evet ama önerilmez: servisler veri şeması üzerinden sıkı bağlanır, biri şemayı değiştirince diğeri bozulur, bağımsız dağıtım anlamını yitirir. Her servis kendi verisinin sahibi olmalı; diğerleri API ya da olaylar üzerinden erişmeli.

</details>

<details>
<summary>Eventual consistency kabul edilebilir mi? Örnekle anlat.</summary>

İş kuralına bağlı. Bir haber sitesindeki okunma sayısının birkaç saniye geç güncellenmesi sorun değildir; yüksek erişilebilirlik ve hız daha değerlidir. Bir bankada iki ayrı şubede aynı paranın iki kez çekilebilmesi kabul edilemez; orada güçlü tutarlılık gerekir.

</details>
