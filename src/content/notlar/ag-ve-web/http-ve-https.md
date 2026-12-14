---
title: HTTP, HTTPS ve önbellek
description: HTTP mesajı, sürümler (1.1, 2, 3), cookie özellikleri, Cache-Control ve ETag, TLS ve sertifikalar.
order: 3
---

> **Kısaca:** HTTP, istemci ile sunucu arasında **metin tabanlı istek-cevap** protokolüdür ve **durumsuzdur**; durum cookie ve token'larla taşınır. **HTTPS** = HTTP + **TLS**: veri şifrelenir, sunucunun kimliği sertifikayla doğrulanır. Önbellek başlıkları (`Cache-Control`, `ETag`) aynı veriyi tekrar indirmeyi önler.

## HTTP sürümleri

| | HTTP/1.1 | HTTP/2 | HTTP/3 |
|---|---|---|---|
| Taşıma | TCP | TCP | **QUIC (UDP)** |
| Biçim | metin | ikili (binary) çerçeveler | ikili |
| Aynı bağlantıda paralel istek | hayır (sırayla; tarayıcı 6 bağlantı açar) | **evet** (multiplexing) | evet |
| Başlık sıkıştırma | yok | HPACK | QPACK |
| Paket kaybında | bağlantı bekler | **bütün akışlar** bekler (TCP) | sadece ilgili akış bekler |

HTTP/2 ile eskiden yapılan “dosyaları birleştir, alt alan adlarına böl” optimizasyonları gereksizleşti.

## Cookie özellikleri

```
Set-Cookie: oturum=abc123; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600
```

| Özellik | Ne yapar |
|---|---|
| `HttpOnly` | JavaScript (`document.cookie`) okuyamaz: XSS ile çalınamaz |
| `Secure` | sadece HTTPS üzerinden gönderilir |
| `SameSite=Strict` | başka siteden gelen hiçbir istekte gönderilmez |
| `SameSite=Lax` | başka siteden sadece üst düzey gezinmede (link tıklama) gönderilir; varsayılan. CSRF'e karşı korur |
| `SameSite=None` | her durumda gönderilir (`Secure` zorunlu); gömülü içerik, üçüncü taraf |
| `Domain`, `Path` | hangi adreslere gönderileceği |
| `Max-Age` / `Expires` | ömür; yoksa tarayıcı kapanınca silinir (oturum cookie'si) |

## HTTP önbelleği

**Cache-Control** tarayıcıya ve CDN'lere ne kadar saklayacaklarını söyler:

| Değer | Anlamı | Nerede |
|---|---|---|
| `max-age=31536000, immutable` | bir yıl sakla, hiç sorma | adında sürüm/hash olan dosyalar (`main.a1b2c3.js`) |
| `no-cache` | saklayabilirsin ama **her seferinde sunucuya doğrulat** | HTML |
| `no-store` | **hiç saklama** | banka hesap sayfası, kişisel veri |
| `private` | sadece tarayıcı saklasın, CDN değil | kullanıcıya özel cevap |
| `public, max-age=600` | herkes 10 dk saklayabilir | GitHub Pages'in varsayılanı |

**Doğrulama (koşullu istek):** Sunucu cevapla birlikte bir **ETag** (içeriğin parmak izi) gönderir. Tarayıcı süre dolunca `If-None-Match: "etag"` ile sorar; içerik değişmediyse sunucu gövdesiz **304 Not Modified** döner. Bant genişliği kazanılır, gidiş-dönüş yine olur.

> **Angular/SPA dağıtım deseni:** Derlenen JS/CSS dosyalarının adında hash var → uzun `max-age` + `immutable`. `index.html` → `no-cache`. Böylece yeni sürüm yayınlanınca kullanıcı hemen yeni `index.html`'i alır, o da yeni dosya adlarını gösterir.

## HTTPS ve TLS

TLS üç şey sağlar:

1. **Gizlilik:** Araya giren trafiği okuyamaz (şifreleme).
2. **Bütünlük:** Araya giren veriyi fark edilmeden değiştiremez.
3. **Kimlik doğrulama:** Konuştuğun sunucu gerçekten o alan adının sahibi (sertifika).

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 226" role="img" aria-label="TLS 1.3 el sıkışması: istemci desteklediği yöntemleri ve anahtar payını gönderir; sunucu kendi payını, sertifikasını ve imzasını gönderir; iki taraf ortak anahtarı hesaplar ve şifreli veri başlar.">
<text class="c sans b sm" x="120" y="12">Tarayıcı</text><text class="c sans b sm" x="520" y="12">Sunucu</text>
<line class="ln" x1="120" y1="26" x2="120" y2="220"/><line class="ln" x1="520" y1="26" x2="520" y2="220"/>
<line class="ln arr hl" x1="120" y1="52" x2="516" y2="64"/><text class="c sm acc b" x="320" y="40">ClientHello</text>
<text class="c sm mut sans" x="320" y="80">desteklediğim yöntemler + anahtar payım</text>
<line class="ln arr hl" x1="520" y1="112" x2="124" y2="124"/><text class="c sm acc b" x="320" y="100">ServerHello + sertifika + imza</text>
<text class="c sm mut sans" x="320" y="140">sunucunun payı; “bu alan adı benim”</text>
<rect class="box warm" x="20" y="150" width="200" height="30" rx="6"/><text class="c sm" x="120" y="165">sertifikayı doğrula</text>
<rect class="box ok" x="200" y="188" width="240" height="30" rx="6"/><text class="c sm" x="320" y="203">ortak anahtar → şifreli HTTP</text>
</svg>
</div>
<figcaption>TLS 1.3'te el sıkışma tek gidiş-dönüş sürer. Asimetrik kriptografi anahtarda anlaşmak için, simetrik şifreleme veri için kullanılır.</figcaption>
</figure>

- **Asimetrik** (açık/gizli anahtar) yavaştır; sadece kimlik doğrulama ve anahtar anlaşması için kullanılır. **Simetrik** (AES gibi) hızlıdır; asıl veri onunla şifrelenir.
- **Sertifika zinciri:** Sitenin sertifikası bir **ara sertifika** tarafından, o da tarayıcının güvendiği bir **kök sertifika** tarafından imzalanır.
- **Let's Encrypt** ücretsiz, otomatik sertifika verir; alan adının sende olduğunu bir doğrulama (HTTP ya da DNS) ile kanıtlarsın. Ayrıntı: [HTTPS sertifikası](https://temurtas.net/blog/https-sertifikasi/) (blog).
- **HSTS** başlığı tarayıcıya “bu siteye bir daha sadece HTTPS ile gel” der; ilk HTTP isteğindeki açığı kapatır.

## Kendini sına

<details>
<summary>HTTP neden “durumsuz” ve bu neden bir avantaj?</summary>

Her istek bağımsızdır; sunucu önceki istekleri hatırlamak zorunda değildir. Bu, herhangi bir sunucunun herhangi bir isteği karşılamasını ve yatay ölçeklemeyi kolaylaştırır. Oturum gibi durum gerektiğinde cookie, token ya da ortak bir oturum deposuyla taşınır.

</details>

<details>
<summary>Yeni sürümü yayınladın ama kullanıcılar eski sayfayı görüyor. Neden olabilir?</summary>

HTML uzun süre önbelleğe alınmış olabilir (`max-age` yüksek), CDN eski kopyayı tutuyor olabilir, ya da service worker eski dosyaları sunuyordur. Çözüm: HTML için `no-cache`, varlık dosyalarında hash'li ad, gerekirse CDN önbelleğini temizlemek (purge), service worker güncelleme akışı.

</details>

<details>
<summary>Ortadaki adam (man-in-the-middle) saldırısını HTTPS nasıl engeller?</summary>

Saldırgan trafiği kendi üzerinden geçirse bile, hedef alan adı için güvenilir bir otoritece imzalanmış geçerli bir sertifika sunamaz; tarayıcı uyarı verir. Kendi sertifikasını sunarsa zincir doğrulanmaz. Bu yüzden kullanıcıların sertifika uyarılarını geçmemesi önemlidir.

</details>
