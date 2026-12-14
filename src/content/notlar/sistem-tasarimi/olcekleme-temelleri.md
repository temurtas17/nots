---
title: Ölçekleme temelleri
description: Dikey ve yatay ölçekleme, yük dengeleyici, durumsuz sunucular, önbellek katmanları, CDN, replikasyon ve sharding, hız sınırlama.
order: 1
---

> **Kısaca:** Tek sunucu yetmeyince ya makineyi büyütürsün (**dikey**) ya da makine eklersin (**yatay**). Yatay ölçekleme için sunucular **durumsuz** olmalı ve önlerine bir **yük dengeleyici** konur. Veritabanı genelde ilk darboğazdır: **önbellek**, **okuma replikaları** ve en son **sharding** ile rahatlatılır.

## Tipik bir web mimarisi

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 244" role="img" aria-label="Kullanıcı statik dosyaları CDN'den, API isteklerini yük dengeleyici üzerinden üç uygulama sunucusundan alır. Uygulamalar Redis önbelleğe, birincil veritabanına ve okuma replikasına erişir. Birincil veritabanı replikaya kopyalanır.">
<rect class="box" x="0" y="100" width="80" height="44" rx="8"/><text class="c sm b" x="40" y="122">Kullanıcı</text>
<rect class="box ok" x="120" y="18" width="120" height="48" rx="8"/><text class="c sm b" x="180" y="36">CDN</text><text class="c sm mut" x="180" y="54">JS, CSS, görsel</text>
<rect class="box hl" x="120" y="98" width="120" height="48" rx="8"/><text class="c sm b" x="180" y="116">Yük</text><text class="c sm b" x="180" y="132">dengeleyici</text>
<rect class="box" x="290" y="40" width="110" height="36" rx="6"/><text class="c sm" x="345" y="58">Uygulama 1</text>
<rect class="box" x="290" y="104" width="110" height="36" rx="6"/><text class="c sm" x="345" y="122">Uygulama 2</text>
<rect class="box" x="290" y="168" width="110" height="36" rx="6"/><text class="c sm" x="345" y="186">Uygulama 3</text>
<rect class="box warm" x="460" y="24" width="140" height="48" rx="8"/><text class="c sm b" x="530" y="42">Redis</text><text class="c sm mut" x="530" y="60">önbellek, oturum</text>
<rect class="box hl" x="460" y="104" width="140" height="48" rx="8"/><text class="c sm b" x="530" y="122">DB birincil</text><text class="c sm mut" x="530" y="140">yazma + okuma</text>
<rect class="box" x="460" y="188" width="140" height="48" rx="8"/><text class="c sm b" x="530" y="206">DB replika</text><text class="c sm mut" x="530" y="224">sadece okuma</text>
<line class="ln arr" x1="80" y1="112" x2="117" y2="50"/><line class="ln arr" x1="80" y1="122" x2="117" y2="122"/>
<line class="ln arr" x1="240" y1="116" x2="287" y2="60"/><line class="ln arr" x1="240" y1="122" x2="287" y2="122"/><line class="ln arr" x1="240" y1="128" x2="287" y2="184"/>
<line class="ln arr" x1="400" y1="56" x2="457" y2="50"/><line class="ln arr" x1="400" y1="122" x2="457" y2="126"/><line class="ln arr" x1="400" y1="188" x2="457" y2="208"/>
<line class="ln arr dash hl" x1="530" y1="152" x2="530" y2="185"/><text class="l sm acc sans" x="538" y="170">kopyalama</text>
</svg>
</div>
</figure>

## Dikey ve yatay ölçekleme

| | Dikey (scale up) | Yatay (scale out) |
|---|---|---|
| Nasıl | daha güçlü makine (CPU, RAM) | daha çok makine |
| Kolaylık | **çok kolay**, kod değişmez | uygulama durumsuz olmalı |
| Sınır | donanımın tavanı, pahalanır | teorik olarak yok |
| Hata dayanımı | tek makine = tek hata noktası | biri düşerse diğerleri çalışır |

Pratikte önce dikey (ucuz ve hızlı), sonra yatay.

## Yük dengeleyici (load balancer)

İstekleri sunuculara dağıtır, **sağlık kontrolüyle** (`/health`) bozuk sunucuyu devreden çıkarır.

- **Algoritmalar:** round robin (sırayla), en az bağlantı, IP hash (aynı kullanıcı aynı sunucuya), ağırlıklı.
- **L4** (TCP düzeyi, hızlı) / **L7** (HTTP düzeyi: yola, başlığa göre yönlendirir; `/api` bir yere, `/` başka yere).
- Örnekler: Nginx, HAProxy, bulut sağlayıcıların yük dengeleyicileri.

**Durumsuz (stateless) sunucu:** Oturum bilgisi sunucunun belleğinde tutulursa kullanıcı başka sunucuya düşünce oturumu kaybolur. Çözüm: oturumu **Redis** gibi ortak bir depoya koymak ya da JWT kullanmak. Yüklenen dosyalar da sunucunun diskine değil **nesne deposuna** (S3 benzeri) gider. “Yapışkan oturum” (sticky session) geçici bir yamadır.

## Önbellek katmanları

İstek yolunda her katmanda önbellek olabilir: **tarayıcı** → **CDN** → **ters vekil** (Nginx) → **uygulama içi** (bellek) → **dağıtık önbellek** (Redis) → **veritabanının kendi önbelleği**. Kullanıcıya en yakın olan en hızlısıdır. Bkz. [önbellek stratejileri](/veritabanlari/normalizasyon-ve-nosql/).

**CDN:** Statik dosyaların kopyalarını dünyanın dört bir yanındaki sunucularda tutar; kullanıcı en yakınından alır. Gecikme düşer, ana sunucunun yükü azalır.

## Veritabanını ölçeklemek

1. **Sorguları ve indeksleri düzelt.** En ucuz ve çoğu zaman en etkili adım.
2. **Önbellek** ekle: sık okunan, seyrek değişen veri.
3. **Okuma replikaları:** Birincil (primary) yazmaları alır ve replikalara kopyalar; okumalar replikalara dağıtılır. Dikkat: **replikasyon gecikmesi** yüzünden yeni yazılan veri replikada birkaç an görünmeyebilir (“profilimi güncelledim ama eski hali görünüyor”). Kritik okumaları birincile yönlendir.
4. **Bölümleme (partitioning):** Büyük tabloyu aynı sunucuda parçalara ayırmak (ör. yıla göre).
5. **Sharding:** Veriyi **farklı sunuculara** bölmek (ör. `kullanici_id % 4`). Yazma kapasitesi artar ama shard'lar arası JOIN ve transaction zorlaşır, yeniden dağıtım karmaşıktır. Son çare olarak düşünülür.

## Hız sınırlama (rate limiting)

Kötüye kullanımı ve aşırı yükü önler: kullanıcı/IP/API anahtarı başına “dakikada 100 istek”.

- **Sabit pencere:** Her dakika sayaç sıfırlanır. Basit, ama pencere sınırında iki katı geçebilir.
- **Kayan pencere:** Son 60 saniyeye bakılır. Daha adil.
- **Token bucket:** Kova saniyede N jetonla dolar, her istek bir jeton harcar. Kısa patlamalara izin verir, ortalamayı sınırlar.
- Aşılınca `429 Too Many Requests` + `Retry-After`. Birden çok sunucuda sayaç ortak olmalı: Redis `INCR` + `EXPIRE`.

## Kendini sına

<details>
<summary>Uygulamanı yatay ölçeklemek için kodda neleri değiştirmen gerekir?</summary>

Sunucu belleğinde durum tutmamak: oturumları ortak depoya (Redis) ya da token'a taşımak, yüklenen dosyaları nesne deposuna koymak, uygulama içi önbelleği dağıtık önbelleğe çevirmek, zamanlanmış görevlerin (cron) birden çok kopyada iki kez çalışmamasını sağlamak (kilit ya da tek bir worker), WebSocket bağlantıları için pub/sub ile sunucular arası mesajlaşma.

</details>

<details>
<summary>Tek hata noktası (single point of failure) nedir? Yukarıdaki şemada nerede var?</summary>

Bozulduğunda bütün sistemi durduran bileşen. Şemada tek yük dengeleyici, tek birincil veritabanı ve tek Redis birer aday. Çözümler: yedekli yük dengeleyiciler, birincil düşünce replikayı birincil yapan otomatik geçiş (failover), Redis için replika/sentinel.

</details>

<details>
<summary>Replikasyon gecikmesi kullanıcıya nasıl yansır, nasıl önlenir?</summary>

Kullanıcı bir şey kaydedip hemen sayfayı yenilediğinde eski veriyi görür. Önlemler: kullanıcının kendi yazdığı veriyi kısa bir süre birincilden okumak (“read your writes”), kritik ekranlarda hep birincili kullanmak, yazma sonrası cevabı doğrudan istemciye dönüp tekrar okumamak.

</details>
