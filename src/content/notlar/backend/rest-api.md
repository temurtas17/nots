---
title: REST API tasarımı
description: Kaynak odaklı URL'ler, HTTP metotları, idempotency, durum kodları, sayfalama, sürümleme, hata biçimi; REST, GraphQL ve gRPC karşılaştırması.
order: 2
---

> **Kısaca:** REST'te her şey bir **kaynaktır** (kullanıcı, proje) ve bir URL ile adreslenir. Ne yapılacağını URL değil **HTTP metodu** söyler: `GET /projeler/42` okur, `DELETE /projeler/42` siler. Sunucu **durumsuzdur** (stateless): her istek kendi kimlik bilgisini taşır. Doğru durum kodu, tutarlı hata biçimi ve sayfalama iyi bir API'nin temelidir.

## Bir istek ve cevabın anatomisi

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 214" role="img" aria-label="Solda HTTP isteği: metot, yol, sorgu parametreleri, başlıklar ve gövde. Sağda cevap: durum kodu, başlıklar ve JSON gövde.">
<rect class="box hl" x="0" y="0" width="300" height="210" rx="8"/>
<text class="sans b sm" x="14" y="22">İstek</text>
<text class="sm" x="14" y="50"><tspan class="acc b">POST</tspan> /api/v1/projeler</text>
<text class="sm mut" x="14" y="76">Authorization: Bearer eyJ…</text>
<text class="sm mut" x="14" y="96">Content-Type: application/json</text>
<text class="sm mut" x="14" y="116">Idempotency-Key: 7f3a…</text>
<line class="grid" x1="14" y1="132" x2="286" y2="132"/>
<text class="sm" x="14" y="156">{ "ad": "GTBYS",</text>
<text class="sm" x="14" y="176">  "il": "Ankara" }</text>
<rect class="box ok" x="340" y="0" width="300" height="210" rx="8"/>
<text class="sans b sm" x="354" y="22">Cevap</text>
<text class="sm" x="354" y="50"><tspan class="okt b">201 Created</tspan></text>
<text class="sm mut" x="354" y="76">Location: /api/v1/projeler/42</text>
<text class="sm mut" x="354" y="96">Content-Type: application/json</text>
<line class="grid" x1="354" y1="132" x2="626" y2="132"/>
<text class="sm" x="354" y="156">{ "id": 42,</text>
<text class="sm" x="354" y="176">  "ad": "GTBYS", … }</text>
<line class="ln arr" x1="302" y1="104" x2="336" y2="104"/>
</svg>
</div>
</figure>

## Kaynak odaklı URL'ler

| İstek | Anlamı |
|---|---|
| `GET /projeler` | listele (filtre, sıralama, sayfa sorgu parametresiyle) |
| `GET /projeler/42` | tek kaydı getir |
| `POST /projeler` | yeni kayıt oluştur |
| `PUT /projeler/42` | kaydın **tamamını** değiştir |
| `PATCH /projeler/42` | kaydın **bir kısmını** güncelle |
| `DELETE /projeler/42` | sil |
| `GET /projeler/42/katmanlar` | bir projenin alt kaynakları |

Kurallar: isimler **çoğul** ve isim (fiil değil: `/getProjects` değil `/projeler`), küçük harf ve tire, iç içe en fazla iki seviye. Kaynağa uymayan eylemler için alt kaynak kullanılabilir: `POST /siparisler/42/iptal`.

## Güvenli ve idempotent metotlar

- **Güvenli (safe):** Sunucudaki durumu değiştirmez. `GET`, `HEAD`, `OPTIONS`.
- **Idempotent:** Aynı isteği **bir kez ya da on kez** göndermek aynı sonucu verir. `GET`, `PUT`, `DELETE` idempotent; **`POST` değil** (iki kez gönderirsen iki kayıt oluşur). `PATCH` duruma göre.

| Metot | Güvenli | Idempotent | Gövde |
|---|---|---|---|
| GET | ✓ | ✓ | yok |
| POST | ✗ | ✗ | var |
| PUT | ✗ | ✓ | var |
| PATCH | ✗ | genelde ✗ | var |
| DELETE | ✗ | ✓ | genelde yok |

**Neden önemli?** Ağ koptuğunda istemci isteği **tekrar** gönderir. Idempotent isteklerde bu güvenlidir. Ödeme gibi kritik POST'larda istemci bir **Idempotency-Key** gönderir; sunucu aynı anahtarı ikinci kez görürse işlemi tekrarlamaz, ilk cevabı döner.

## Durum kodları

| Kod | Ne zaman |
|---|---|
| **200** OK | başarılı GET, PUT, PATCH |
| **201** Created | POST ile oluşturuldu (`Location` başlığıyla) |
| **204** No Content | başarılı, dönecek gövde yok (DELETE) |
| **400** Bad Request | gövde/parametre hatalı biçimde |
| **401** Unauthorized | kimlik yok ya da geçersiz (giriş yapılmamış) |
| **403** Forbidden | kimlik var ama **yetki yok** |
| **404** Not Found | kaynak yok |
| **409** Conflict | çakışma (aynı e-posta zaten kayıtlı, sürüm çakışması) |
| **422** Unprocessable Content | biçim doğru ama iş kuralına aykırı |
| **429** Too Many Requests | hız sınırı aşıldı |
| **500** Internal Server Error | sunucu hatası (istemcinin suçu değil) |
| **503** Service Unavailable | geçici olarak hizmet dışı |

Ayrıntılı anlatım: [HTTP durum kodları](https://temurtas.net/blog/http-durum-kodlari/) (blog).

**Tutarlı hata gövdesi** kullan; istemci her hatayı aynı şekilde işleyebilsin. Bir standart: RFC 9457 “Problem Details”:

```json
{ "type": "https://api.ornek.com/hatalar/dogrulama",
  "title": "Doğrulama hatası", "status": 422,
  "errors": [{ "alan": "eposta", "mesaj": "Geçerli bir e-posta girin" }] }
```

## Sayfalama, filtre, sıralama

`GET /projeler?il=ankara&sirala=-olusturma&sayfa=2&boyut=20`

| | Offset (`?sayfa=3&boyut=20`) | Cursor (`?sonra=eyJpZCI6NDJ9`) |
|---|---|---|
| Nasıl | `LIMIT 20 OFFSET 40` | `WHERE id > 42 LIMIT 20` |
| Sayfaya atlama | ✓ | ✗ (sadece ileri/geri) |
| Büyük tablolarda | yavaşlar (atlanan satırlar da okunur) | **hızlı** (indeks kullanır) |
| Araya kayıt eklenirse | kayma, tekrar eden/atlanan kayıt | tutarlı |
| Ne zaman | yönetim paneli, tablo | sonsuz kaydırma, akış, büyük veri |

## Sürümleme ve diğer konular

- **Sürümleme:** Geriye uyumsuz değişiklikte yeni sürüm. En yaygın: URL'de (`/api/v1/`). Alternatif: başlıkta. Alan eklemek uyumlu, alan silmek/yeniden adlandırmak **uyumsuz** değişikliktir.
- **Hız sınırlama (rate limiting):** Kullanıcı/IP başına dakikada N istek; aşılınca `429` ve `Retry-After`.
- **Belgeleme:** OpenAPI (Swagger) ile sözleşme yazılır; istemci kodu ve test buradan üretilebilir.
- **Doğrulama:** İstemciden gelen her şeyi sunucuda doğrula (şema: Zod, Joi, class-validator). İstemci tarafı doğrulama sadece kullanıcı deneyimi içindir.

## REST, GraphQL, gRPC

| | REST | GraphQL | gRPC |
|---|---|---|---|
| Biçim | JSON üzerinden HTTP | tek uç nokta, sorgu dili | Protocol Buffers (ikili), HTTP/2 |
| Veri çekme | sunucu belirler; fazla/eksik veri olabilir | **istemci ne isterse** o kadar | sözleşmeyle belirli |
| Önbellek | HTTP önbelleği doğal | zor (hep POST) | zor |
| Güçlü yanı | basit, her yerde | çok farklı ekranlar, mobil | servisler arası, hızlı, tipli |

## Kendini sına

<details>
<summary>PUT ile PATCH farkı?</summary>

PUT kaynağın **tamamını** gönderilen haliyle değiştirir (gönderilmeyen alanlar boşalır/varsayılana döner) ve idempotenttir. PATCH sadece gönderilen alanları günceller. Pratikte çoğu “düzenle” formu PATCH'tir.

</details>

<details>
<summary>401 ile 403 farkı?</summary>

401: “Seni tanımıyorum”: token yok, süresi dolmuş ya da geçersiz; giriş yapmak çözer. 403: “Seni tanıyorum ama izin yok”: giriş yapmış kullanıcı yönetici sayfasına girmeye çalışıyor; tekrar giriş yapmak çözmez.

</details>

<details>
<summary>REST'te “stateless” ne demek? Oturum yok mu demek?</summary>

Sunucu, istekler arasında istemciye ait **bağlam** tutmaz; her istek anlaşılmak için gereken her şeyi (token, parametreler) taşır. Veritabanında veri tutulur tabii ki. Kazancı: herhangi bir sunucu herhangi bir isteği karşılayabilir, yatay ölçekleme kolaylaşır.

</details>

<details>
<summary>Bir listede binlerce kayıt var ve sayfalar geç açılıyor. Ne yaparsın?</summary>

Sayfalama yoksa ekle; offset ile derin sayfalar yavaşsa cursor'a geç. Filtre ve sıralama kolonlarına indeks ekle (EXPLAIN ile kontrol et). Sadece gereken kolonları seç, N+1 sorgu var mı bak, sık değişmeyen sonuçları önbelleğe al. Bkz. [indeksler](/veritabanlari/indeksler/).

</details>
