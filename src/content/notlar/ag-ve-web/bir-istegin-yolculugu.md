---
title: Tarayıcıya adres yazınca ne olur?
description: "Mülakatların klasik sorusu: DNS, TCP, TLS, HTTP, sunucu tarafı ve sayfanın çizilmesi; sekiz adımda bir isteğin yolculuğu."
order: 2
---

> **Kısaca:** Adres yazılınca tarayıcı önce alan adının IP'sini bulur (**DNS**), sunucuyla bağlantı kurar (**TCP**), bağlantıyı şifreler (**TLS**), **HTTP isteği** gönderir; sunucu tarafında yük dengeleyici, uygulama ve veritabanı çalışır; gelen HTML ayrıştırılır, ek kaynaklar indirilir ve sayfa **çizilir**. Bu soruda derinlik sende: her adımda ne kadar ayrıntıya inebildiğin ölçülür.

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 186" role="img" aria-label="Sekiz adım: adres ve önbellek, DNS, TCP bağlantısı, TLS el sıkışması, HTTP isteği, sunucu tarafı, HTTP cevabı, sayfanın çizilmesi.">
<rect class="box" x="0" y="10" width="145" height="62" rx="8"/><text class="c sm b" x="72" y="32">1. Adres</text><text class="c sm mut sans" x="72" y="54">önbellek, HSTS</text>
<rect class="box hl" x="165" y="10" width="145" height="62" rx="8"/><text class="c sm b" x="237" y="32">2. DNS</text><text class="c sm mut sans" x="237" y="54">ad → IP</text>
<rect class="box hl" x="330" y="10" width="145" height="62" rx="8"/><text class="c sm b" x="402" y="32">3. TCP</text><text class="c sm mut sans" x="402" y="54">el sıkışma</text>
<rect class="box hl" x="495" y="10" width="145" height="62" rx="8"/><text class="c sm b" x="567" y="32">4. TLS</text><text class="c sm mut sans" x="567" y="54">sertifika, şifre</text>
<rect class="box warm" x="495" y="116" width="145" height="62" rx="8"/><text class="c sm b" x="567" y="138">5. HTTP isteği</text><text class="c sm mut sans" x="567" y="160">GET / + başlıklar</text>
<rect class="box warm" x="330" y="116" width="145" height="62" rx="8"/><text class="c sm b" x="402" y="138">6. Sunucu</text><text class="c sm mut sans" x="402" y="160">LB → uygulama → DB</text>
<rect class="box warm" x="165" y="116" width="145" height="62" rx="8"/><text class="c sm b" x="237" y="138">7. HTTP cevabı</text><text class="c sm mut sans" x="237" y="160">200 + HTML</text>
<rect class="box ok" x="0" y="116" width="145" height="62" rx="8"/><text class="c sm b" x="72" y="138">8. Çizim</text><text class="c sm mut sans" x="72" y="160">DOM, CSS, JS</text>
<line class="ln arr" x1="145" y1="41" x2="162" y2="41"/><line class="ln arr" x1="310" y1="41" x2="327" y2="41"/><line class="ln arr" x1="475" y1="41" x2="492" y2="41"/>
<line class="ln arr" x1="567" y1="72" x2="567" y2="113"/>
<line class="ln arr" x1="495" y1="147" x2="478" y2="147"/><line class="ln arr" x1="330" y1="147" x2="313" y2="147"/><line class="ln arr" x1="165" y1="147" x2="148" y2="147"/>
</svg>
</div>
</figure>

## 1. Adres ve önbellek

Tarayıcı yazılanın bir adres mi arama mı olduğuna karar verir, `https://` ekler. Daha önce **HSTS** başlığı görülmüş bir siteyse doğrudan HTTPS'e gider. Sayfa önbellekte taze duruyorsa ağa hiç çıkmayabilir.

## 2. DNS: alan adından IP'ye

Sırayla bakılan yerler: tarayıcı önbelleği → işletim sistemi önbelleği (ve `hosts` dosyası) → ağdaki **çözümleyici** (resolver; modem, operatör ya da 1.1.1.1 gibi). Çözümleyici cevabı bilmiyorsa **kök sunucuya** (“.net'i kim bilir?”), oradan **TLD sunucusuna** (“temurtas.net'i kim bilir?”), oradan alan adının **yetkili sunucusuna** sorar. Cevap TTL süresi kadar önbelleğe alınır.

- **A** kaydı IPv4, **AAAA** IPv6, **CNAME** başka bir ada takma ad, **MX** e-posta sunucusu, **TXT** doğrulama metinleri.
- Ayrıntılı anlatım: [DNS kayıtları](https://temurtas.net/blog/dns-kayitlari/) (blog).

## 3. TCP bağlantısı

IP ve port (HTTPS için 443) bilindiğine göre **üçlü el sıkışma** yapılır: SYN → SYN-ACK → ACK. Bkz. [TCP ve UDP](/ag-ve-web/katmanlar-tcp-udp/). HTTP/3'te bu adım QUIC ile TLS'e birleşir.

## 4. TLS el sıkışması

İstemci desteklediği şifreleme yöntemlerini söyler; sunucu **sertifikasını** gönderir. Tarayıcı sertifikanın alan adına ait olduğunu, süresinin geçmediğini ve güvendiği bir **sertifika otoritesince** imzalandığını kontrol eder. Taraflar ortak bir **oturum anahtarı** üzerinde anlaşır; bundan sonrası simetrik şifrelemeyle gider. TLS 1.3'te bu tek gidiş-dönüş sürer. Bkz. [HTTP ve HTTPS](/ag-ve-web/http-ve-https/).

## 5. HTTP isteği

```
GET / HTTP/2
Host: temurtas.net
User-Agent: ...
Accept: text/html
Accept-Encoding: gzip, br
Cookie: tema=koyu
```

## 6. Sunucu tarafı

İstek önce bir **CDN** ya da **yük dengeleyiciye** (load balancer) gelebilir; o da uygun bir uygulama sunucusuna iletir. Ters vekil (Nginx) statik dosyaları kendisi verir, dinamik istekleri uygulamaya geçirir. Uygulama kimlik ve yetki kontrolü yapar, gerekirse **önbelleğe** (Redis) ve **veritabanına** sorar, cevabı üretir. Bkz. [ölçekleme temelleri](/sistem-tasarimi/olcekleme-temelleri/).

## 7. HTTP cevabı

Durum kodu (200, 301, 404...), başlıklar (`Content-Type`, `Cache-Control`, `Set-Cookie`) ve gövde (HTML). Yönlendirme (301/302) gelirse tarayıcı yeni adrese gider ve bazı adımları tekrarlar.

## 8. Sayfanın çizilmesi

HTML ayrıştırılıp DOM kurulur; CSS, JavaScript ve görseller için **yeni istekler** atılır (çoğu aynı bağlantı üzerinden, HTTP/2 ile paralel). CSSOM ile render ağacı, layout, paint, composite. JavaScript çalışır, API'lere ek istekler (fetch) gider. Bkz. [tarayıcı sayfayı nasıl çizer?](/frontend/tarayici-nasil-calisir/)

> **Cevap verirken ipucu:** Önce sekiz adımı tek cümlelerle say, sonra “İsterseniz herhangi birine derinlemesine girebilirim” de. Mülakatçının ilgisini çeken adıma inersin; kendi deneyimine yakın olanı (ör. sunucu tarafı, veritabanı, ön yüz performansı) seçmesini sağlarsın.

## Kendini sına

<details>
<summary>Sitenin DNS kaydını değiştirdin ama bazı kullanıcılar hâlâ eski sunucuya gidiyor. Neden?</summary>

DNS cevapları TTL süresi boyunca çözümleyicilerde ve cihazlarda önbelleğe alınır. Eski kayıt süresi dolana kadar kullanılmaya devam eder. Taşınmadan önce TTL'i düşürmek (ör. 300 sn) geçişi hızlandırır.

</details>

<details>
<summary>Sayfa ilk ziyarette yavaş, sonrakilerde hızlı. Hangi adımlar önbellekten geliyor?</summary>

DNS cevabı (TTL), tarayıcının HTTP önbelleğindeki CSS/JS/görseller (`Cache-Control`, `ETag`), bazen açık kalan bağlantılar (keep-alive) ve TLS oturum yeniden kullanımı. Hatta service worker varsa sayfanın tamamı.

</details>

<details>
<summary>HTTPS sitesinde ağdaki biri neleri görebilir?</summary>

Hedef IP adresini, bağlanılan alan adını (TLS'teki SNI alanı ve DNS sorgusu, şifreli DNS kullanılmıyorsa), trafik miktarını ve zamanlamasını. URL'nin yolunu (`/hesap/ayarlar`), sorgu parametrelerini, başlıkları, cookie'leri ve içeriği göremez.

</details>
