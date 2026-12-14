---
title: Ağ katmanları, TCP ve UDP
description: OSI ve TCP/IP modeli, IP adresi ve port, TCP'nin üçlü el sıkışması, TCP ile UDP farkı, WebSocket.
order: 1
---

> **Kısaca:** Ağ iletişimi **katmanlara** ayrılır; her katman bir alttakinin hizmetini kullanır. **IP** paketi doğru **bilgisayara**, **port** doğru **uygulamaya** götürür. **TCP** bağlantılı ve güvenilirdir (sıra ve teslim garantisi), **UDP** bağlantısız ve hızlıdır (garanti yok).

## Katmanlar

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 216" role="img" aria-label="Solda OSI'nin yedi katmanı, ortada TCP/IP'nin dört katmanı, sağda her katmanın örnek protokolleri.">
<text class="c sans b sm" x="100" y="0" style="dominant-baseline:hanging">OSI (7)</text>
<rect class="box" x="0" y="18" width="200" height="28"/><text class="c sm" x="100" y="32">7 Uygulama</text>
<rect class="box" x="0" y="46" width="200" height="28"/><text class="c sm" x="100" y="60">6 Sunum</text>
<rect class="box" x="0" y="74" width="200" height="28"/><text class="c sm" x="100" y="88">5 Oturum</text>
<rect class="box" x="0" y="102" width="200" height="28"/><text class="c sm" x="100" y="116">4 Taşıma</text>
<rect class="box" x="0" y="130" width="200" height="28"/><text class="c sm" x="100" y="144">3 Ağ</text>
<rect class="box" x="0" y="158" width="200" height="28"/><text class="c sm" x="100" y="172">2 Veri bağı</text>
<rect class="box" x="0" y="186" width="200" height="28"/><text class="c sm" x="100" y="200">1 Fiziksel</text>
<text class="c sans b sm" x="315" y="0" style="dominant-baseline:hanging">TCP/IP (4)</text>
<rect class="box hl" x="230" y="18" width="170" height="84"/><text class="c sm b" x="315" y="60">Uygulama</text>
<rect class="box warm" x="230" y="102" width="170" height="28"/><text class="c sm b" x="315" y="116">Taşıma</text>
<rect class="box ok" x="230" y="130" width="170" height="28"/><text class="c sm b" x="315" y="144">İnternet</text>
<rect class="box" x="230" y="158" width="170" height="56"/><text class="c sm b" x="315" y="186">Ağ erişimi</text>
<text class="l sm" x="420" y="52">HTTP, DNS, TLS, SSH</text><text class="l sm mut sans" x="420" y="72">uygulamanın dili</text>
<text class="l sm" x="420" y="116">TCP, UDP · port</text>
<text class="l sm" x="420" y="144">IP · IP adresi</text>
<text class="l sm" x="420" y="178">Ethernet, Wi-Fi</text><text class="l sm mut sans" x="420" y="196">MAC adresi, kablo</text>
</svg>
</div>
<figcaption>Gönderirken veri yukarıdan aşağı paketlenir (her katman kendi başlığını ekler), alırken aşağıdan yukarı açılır.</figcaption>
</figure>

Mülakatta genelde şu eşleme beklenir: **HTTP → uygulama, TCP/UDP → taşıma, IP → ağ (internet), Ethernet → veri bağı.** Yük dengeleyiciler de buna göre adlandırılır: **L4** (TCP/port'a bakar), **L7** (HTTP yoluna, başlığına bakar).

## IP adresi ve port

- **IP adresi** bir cihazı bulur: IPv4 `185.199.108.153` (32 bit), IPv6 `2606:50c0:8000::153` (128 bit).
- **Port** o cihazdaki uygulamayı bulur: 0–65535. Bilinen portlar: **80** HTTP, **443** HTTPS, **22** SSH, **5432** PostgreSQL, **6379** Redis, **53** DNS.
- Bir bağlantı beş bilgiyle tanımlanır: kaynak IP, kaynak port, hedef IP, hedef port, protokol.
- **Özel (private) adresler:** `10.x`, `172.16–31.x`, `192.168.x` internette yönlendirilmez; evdeki modem **NAT** ile hepsini tek bir genel IP'nin arkasında çıkarır. `127.0.0.1` (localhost) makinenin kendisidir.

## TCP: üçlü el sıkışma

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 222" role="img" aria-label="İstemci SYN gönderir, sunucu SYN-ACK ile cevap verir, istemci ACK gönderir. Bağlantı kurulduktan sonra veri akar.">
<text class="c sans b sm" x="120" y="12">İstemci</text><text class="c sans b sm" x="520" y="12">Sunucu</text>
<line class="ln" x1="120" y1="26" x2="120" y2="216"/><line class="ln" x1="520" y1="26" x2="520" y2="216"/>
<line class="ln arr hl" x1="120" y1="52" x2="516" y2="64"/><text class="c sm acc b" x="320" y="40">SYN (seq = x)</text>
<line class="ln arr hl" x1="520" y1="98" x2="124" y2="110"/><text class="c sm acc b" x="320" y="86">SYN-ACK (seq = y, ack = x+1)</text>
<line class="ln arr hl" x1="120" y1="144" x2="516" y2="156"/><text class="c sm acc b" x="320" y="132">ACK (ack = y+1)</text>
<rect class="box ok" x="200" y="178" width="240" height="30" rx="6"/><text class="c sm" x="320" y="193">bağlantı kuruldu → veri</text>
<text class="r sm mut sans" x="108" y="76">1 gidiş-dönüş</text><text class="r sm mut sans" x="108" y="94">(RTT)</text>
</svg>
</div>
</figure>

TCP'nin sağladıkları:

- **Güvenilir teslim:** Her segmenti numaralar; karşı taraf aldığını onaylar (ACK), onay gelmezse yeniden gönderir.
- **Sıra:** Paketler farklı yollardan farklı sırayla gelse bile uygulamaya doğru sırayla verilir.
- **Akış ve tıkanıklık kontrolü:** Alıcı ve ağ kaldırabildiği kadar gönderir.
- Bağlantı `FIN` ile kapatılır (dörtlü el sıkışma).

Bedeli: Bağlantı kurmak en az bir gidiş-dönüş sürer; kaybolan tek paket arkasındakileri bekletir (**head-of-line blocking**).

## TCP mi, UDP mi?

| | TCP | UDP |
|---|---|---|
| Bağlantı | kurulur (el sıkışma) | yok, doğrudan gönder |
| Teslim garantisi | var (yeniden gönderim) | **yok** |
| Sıra | korunur | korunmaz |
| Hız / gecikme | daha yavaş başlangıç | **düşük gecikme** |
| Başlık | 20+ bayt | 8 bayt |
| Kullanım | web (HTTP/1.1, HTTP/2), e-posta, SSH, veritabanı | **DNS**, görüntülü görüşme, canlı yayın, oyun, **HTTP/3 (QUIC)** |

Görüntülü görüşmede 200 ms önceki kaybolan bir kareyi yeniden göndermenin anlamı yoktur; yenisi gelmiştir. Bu yüzden UDP seçilir.

## WebSocket

HTTP istek-cevap modelidir: sunucu kendiliğinden istemciye bir şey gönderemez. **WebSocket**, bir HTTP isteğiyle başlayıp (`Upgrade: websocket`) aynı TCP bağlantısını **iki yönlü ve sürekli** bir kanala çevirir. Sohbet, canlı bildirim, ortak düzenleme, canlı harita konumları için kullanılır.

| Yöntem | Nasıl | Ne zaman |
|---|---|---|
| **Polling** | istemci her N saniyede sorar | basit, seyrek güncelleme |
| **Long polling** | istek, yeni veri olana kadar açık bekler | eski tarayıcı uyumu |
| **Server-Sent Events (SSE)** | sunucudan istemciye tek yönlü akış (HTTP) | bildirim, ilerleme çubuğu, canlı skor |
| **WebSocket** | iki yönlü, sürekli | sohbet, oyun, ortak çalışma |

## Kendini sına

<details>
<summary>DNS neden UDP kullanır?</summary>

DNS sorgusu ve cevabı genelde tek küçük pakete sığar; TCP'nin el sıkışması sorgunun kendisinden uzun sürerdi. Cevap gelmezse istemci zaten tekrar sorar. Cevap çok büyükse (ör. DNSSEC) ya da bölge aktarımında DNS TCP'ye geçer.

</details>

<details>
<summary>Bir porta “bağlanılamıyor” hatası alıyorsun. Nelere bakarsın?</summary>

Uygulama gerçekten o portta dinliyor mu (`lsof -i :5432`, `ss -ltn`)? Sadece `127.0.0.1`'de mi dinliyor (dışarıdan erişilemez)? Güvenlik duvarı / bulut güvenlik grubu portu açıyor mu? Docker'da port yayınlanmış mı (`-p 5432:5432`)? DNS doğru IP'yi mi veriyor?

</details>

<details>
<summary>HTTP/3 neden UDP üzerinde çalışıyor?</summary>

TCP işletim sistemi çekirdeğinde olduğu için değiştirmesi yavaştır ve kaybolan bir paket bütün akışları bekletir. QUIC, UDP üzerinde kendi güvenilirlik ve şifreleme katmanını kurar: bağlantı ve TLS el sıkışması birleşir (daha az gidiş-dönüş), her akış bağımsızdır, ağ değişince (Wi-Fi → mobil) bağlantı kopmaz.

</details>
