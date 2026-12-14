---
title: Kimlik doğrulama ve web güvenliği
description: Session ile JWT, OAuth ve OpenID Connect, şifre saklama; SQL injection, XSS, CSRF ve CORS.
order: 3
---

> **Kısaca:** **Authentication** (kimlik doğrulama) “sen kimsin?”, **authorization** (yetkilendirme) “bunu yapmaya iznin var mı?” sorusudur. Oturum ya **sunucuda tutulur** (session + cookie) ya da **imzalı bir token** (JWT) ile taşınır. Şifreler **hash**'lenerek saklanır. En sık açıklar: SQL injection, XSS ve CSRF; CORS ise bir açık değil, tarayıcının güvenlik kuralıdır.

## Session mı, JWT mi?

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 230" role="img" aria-label="Solda session: sunucu oturumu veritabanında tutar, tarayıcıya sadece oturum kimliği içeren cookie verir. Sağda JWT: sunucu imzalı token verir, sonraki isteklerde imzayı doğrular, veritabanına bakmaz.">
<text class="sans b sm" x="0" y="12">Session + cookie</text>
<rect class="box" x="0" y="30" width="90" height="170" rx="8"/><text class="c sm b" x="45" y="50">Tarayıcı</text>
<rect class="box" x="190" y="30" width="90" height="170" rx="8"/><text class="c sm b" x="235" y="50">Sunucu</text>
<rect class="box warm" x="190" y="168" width="90" height="28" rx="4"/><text class="c sm" x="235" y="182">Redis/DB</text>
<line class="ln arr" x1="90" y1="78" x2="186" y2="78"/><text class="c sm" x="140" y="70">giriş</text>
<line class="ln arr hl" x1="190" y1="110" x2="94" y2="110"/><text class="c sm acc" x="140" y="102">sid=abc</text>
<line class="ln arr" x1="90" y1="146" x2="186" y2="146"/><text class="c sm" x="140" y="138">cookie</text>
<path class="ln arr dash" d="M260 150 V164"/>
<text class="sm mut sans" x="0" y="222">Her istekte oturum sunucuda aranır.</text>
<line class="grid" x1="318" y1="0" x2="318" y2="226"/>
<text class="sans b sm" x="340" y="12">JWT (token)</text>
<rect class="box" x="340" y="30" width="90" height="170" rx="8"/><text class="c sm b" x="385" y="50">İstemci</text>
<rect class="box" x="530" y="30" width="110" height="170" rx="8"/><text class="c sm b" x="585" y="50">Sunucu</text>
<rect class="box ok" x="538" y="150" width="94" height="40" rx="4"/><text class="c sm" x="585" y="164">imzayı</text><text class="c sm" x="585" y="180">doğrula</text>
<line class="ln arr" x1="430" y1="78" x2="526" y2="78"/><text class="c sm" x="480" y="70">giriş</text>
<line class="ln arr hl" x1="530" y1="110" x2="434" y2="110"/><text class="c sm acc" x="480" y="102">eyJhbGci…</text>
<line class="ln arr" x1="430" y1="146" x2="526" y2="146"/><text class="c sm" x="480" y="138">Bearer</text>
<text class="sm mut sans" x="340" y="222">Veritabanına bakmadan doğrulanır.</text>
</svg>
</div>
</figure>

| | Session + cookie | JWT |
|---|---|---|
| Durum nerede | **sunucuda** (bellek, Redis, DB) | **token'ın içinde** (imzalı) |
| Doğrulama | her istekte oturum deposuna bakılır | imza kontrolü, depo gerekmez |
| Hemen iptal (çıkış, hesabı kapatma) | **kolay**: oturumu sil | **zor**: token süresi dolana kadar geçerli |
| Ölçekleme | ortak oturum deposu gerekir | sunucular bağımsız |
| Tipik kullanım | klasik web uygulaması | servisler arası, mobil, tek oturum açma (SSO) |

**JWT'nin yapısı:** `header.payload.signature` (üçü Base64URL). Payload **şifreli değil**, sadece imzalıdır: herkes okuyabilir, kimse değiştiremez. İçine şifre ya da gizli bilgi koyma.

```json
// payload örneği
{ "sub": "42", "rol": "editor", "iat": 1765700000, "exp": 1765700900 }
```

**Yaygın desen:** Kısa ömürlü (5–15 dk) **access token** + uzun ömürlü **refresh token**. Access token süresi dolunca refresh token ile yenisi alınır; refresh token sunucuda tutulup iptal edilebilir. Tarayıcıda token'ları `HttpOnly; Secure; SameSite` cookie'de tutmak, `localStorage`'dan daha güvenlidir (XSS ile çalınamaz).

## OAuth 2.0 ve OpenID Connect

- **OAuth 2.0** bir **yetkilendirme** protokolüdür: “Bu uygulama, benim adıma Google Drive'ımı okuyabilsin.” Uygulama şifreni görmez; bir **access token** alır.
- **OpenID Connect (OIDC)**, OAuth'un üstüne **kimlik** katmanı ekler: “Google ile giriş yap.” Kullanıcı bilgisi bir **ID token**'da (JWT) gelir.
- Tarayıcı ve mobil uygulamalar için önerilen akış: **Authorization Code + PKCE**.

## Şifre saklama

- **Asla düz metin** saklama. **Asla geri çözülebilir şifreleme** de kullanma.
- **Yavaş, tuzlu (salted) hash** kullan: **Argon2id**, **bcrypt** ya da scrypt. MD5, SHA-1, hatta tek başına SHA-256 şifre için **uygun değildir**: çok hızlıdırlar, saniyede milyarlarca deneme yapılabilir.
- **Salt** (tuz): Her kullanıcıya özel rastgele değer; aynı şifreler farklı hash üretir, hazır tablolar (rainbow table) işe yaramaz. bcrypt ve Argon2 bunu kendisi yapar.

```js
const hash = await bcrypt.hash(sifre, 12);          // 12 = maliyet faktörü
const dogruMu = await bcrypt.compare(girilen, hash);
```

## En sık açıklar (OWASP)

### SQL injection

Kullanıcı girdisi SQL metnine **birleştirilirse** saldırgan sorguyu değiştirebilir:

```js
// AÇIK: eposta = "' OR '1'='1" ise bütün kullanıcılar döner
db.query(`SELECT * FROM kullanicilar WHERE eposta = '${eposta}'`);

// GÜVENLİ: parametreli sorgu, girdi her zaman veri olarak işlenir
db.query('SELECT * FROM kullanicilar WHERE eposta = $1', [eposta]);
```

ORM ve sorgu kurucular varsayılan olarak parametre kullanır; ham SQL yazarken dikkat.

### XSS (Cross-Site Scripting)

Saldırganın girdisi sayfaya **HTML/JS olarak** basılır ve başka kullanıcıların tarayıcısında çalışır (cookie, token çalınır).

- Çıktıyı **kaçışla** (escape). Angular `{{ }}` ve `[textContent]` bunu otomatik yapar; `[innerHTML]`'i de temizler (sanitize). `bypassSecurityTrustHtml` ancak içeriğe gerçekten güveniyorsan.
- **Content-Security-Policy** başlığı, hangi kaynaklardan script çalışabileceğini sınırlar.
- Oturum cookie'si `HttpOnly` olursa JavaScript okuyamaz.

### CSRF (Cross-Site Request Forgery)

Kullanıcı bankaya giriş yapmışken kötü bir siteye girer; o site, tarayıcının cookie'yi **otomatik eklemesinden** yararlanıp bankaya istek gönderir.

- Cookie'lerde **`SameSite=Lax`** ya da `Strict` (modern tarayıcılarda Lax varsayılan).
- Durum değiştiren işlemler için **CSRF token** (formda gizli, tahmin edilemez değer).
- GET istekleri hiçbir zaman veri değiştirmemeli.
- Token'ı cookie yerine `Authorization` başlığıyla gönderen API'ler CSRF'e karşı doğal olarak korunur (ama XSS'e dikkat).

## CORS

Tarayıcı, bir sayfanın **başka bir kökene** (origin = protokol + alan adı + port) yaptığı isteklerin cevabını, o sunucu izin vermedikçe JavaScript'e **göstermez** (Same-Origin Policy). CORS, sunucunun “bu kökene izin veriyorum” demesidir:

```
Access-Control-Allow-Origin: https://app.ornek.com
Access-Control-Allow-Methods: GET, POST, PATCH
Access-Control-Allow-Headers: Authorization, Content-Type
Access-Control-Allow-Credentials: true
```

- “Basit” olmayan isteklerden (ör. `PATCH`, `Authorization` başlığı, JSON gövde) önce tarayıcı bir **preflight** `OPTIONS` isteği gönderir.
- CORS **sunucuyu korumaz**; kullanıcının tarayıcısını korur. `curl` CORS'u umursamaz.
- `Allow-Origin: *` ile birlikte cookie (credentials) gönderilemez.
- Geliştirmede CORS hatasını aşmanın temiz yolu: Angular dev server'da **proxy** (`proxy.conf.json`).

## Kendini sına

<details>
<summary>JWT'yi nasıl iptal edersin (kullanıcı çıkış yaptı)?</summary>

JWT durumsuz olduğu için doğrudan iptal edilemez. Seçenekler: access token ömrünü kısa tutmak (dakikalar) ve refresh token'ı sunucuda silmek; iptal edilen token kimliklerini (`jti`) süreleri dolana kadar bir kara listede (Redis) tutmak; kullanıcı başına bir “token sürümü” tutup değiştirmek.

</details>

<details>
<summary>Şifre için neden SHA-256 yetmez?</summary>

SHA-256 hızlı olmak için tasarlanmıştır; GPU'larla saniyede milyarlarca deneme yapılır ve sızan bir veritabanındaki zayıf şifreler kısa sürede kırılır. bcrypt/Argon2 bilerek yavaştır ve maliyeti ayarlanabilir; Argon2 ayrıca bellek de harcatarak GPU saldırılarını zorlaştırır.

</details>

<details>
<summary>Ön yüzde “bu butonu sadece yöneticiye göster” demek yetki kontrolü sayılır mı?</summary>

Hayır. Bu sadece kullanıcı deneyimidir; isteği herkes doğrudan API'ye gönderebilir. Yetki kontrolü **her zaman sunucuda**, her istekte yapılmalı: kullanıcının rolü ve o kayda erişimi var mı (ör. başka kullanıcının `/siparisler/43`'üne erişemesin; buna IDOR açığı denir).

</details>
