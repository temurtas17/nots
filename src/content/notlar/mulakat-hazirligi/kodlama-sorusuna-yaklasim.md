---
title: Kodlama sorusuna yaklaşım
description: Canlı kodlama mülakatında adım adım ilerlemek, sesli düşünmek, takılınca ne yapmak, karmaşıklığı söylemek ve sık yapılan hatalar.
order: 1
---

> **Kısaca:** Kodlama mülakatında sadece doğru cevap değil **süreç** değerlendirilir: soruyu netleştirmen, örnekle düşünmen, önce basit çözümü söyleyip sonra iyileştirmen, **sesli düşünmen**, temiz kod yazman ve kendi kodunu test etmen. Sessizce 20 dakika yazıp “bitti” demek, yanlış ama iyi anlatılmış bir çözümden daha kötü sonuç verebilir.

## Altı adım

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 96" role="img" aria-label="Altı adım: anla, örnekle, kaba kuvvet, iyileştir, kodla, test et.">
<rect class="box hl" x="0" y="16" width="94" height="48" rx="8"/><text class="c sm b" x="47" y="34">1. Anla</text><text class="c sm mut sans" x="47" y="52">soru sor</text>
<rect class="box hl" x="109" y="16" width="94" height="48" rx="8"/><text class="c sm b" x="156" y="34">2. Örnekle</text><text class="c sm mut sans" x="156" y="52">kenar durum</text>
<rect class="box warm" x="218" y="16" width="94" height="48" rx="8"/><text class="c sm b" x="265" y="34">3. Kaba</text><text class="c sm mut sans" x="265" y="52">kuvvet + O()</text>
<rect class="box warm" x="327" y="16" width="94" height="48" rx="8"/><text class="c sm b" x="374" y="34">4. İyileştir</text><text class="c sm mut sans" x="374" y="52">kalıp ara</text>
<rect class="box ok" x="436" y="16" width="94" height="48" rx="8"/><text class="c sm b" x="483" y="34">5. Kodla</text><text class="c sm mut sans" x="483" y="52">sesli düşün</text>
<rect class="box ok" x="545" y="16" width="94" height="48" rx="8"/><text class="c sm b" x="592" y="34">6. Test et</text><text class="c sm mut sans" x="592" y="52">elle izle</text>
<line class="ln arr" x1="94" y1="40" x2="106" y2="40"/><line class="ln arr" x1="203" y1="40" x2="215" y2="40"/><line class="ln arr" x1="312" y1="40" x2="324" y2="40"/><line class="ln arr" x1="421" y1="40" x2="433" y2="40"/><line class="ln arr" x1="530" y1="40" x2="542" y2="40"/>
<text class="c sm mut sans" x="156" y="86">~5 dk</text><text class="c sm mut sans" x="320" y="86">~10 dk</text><text class="c sm mut sans" x="538" y="86">~20 dk</text>
</svg>
</div>
<figcaption>45 dakikalık bir oturum için kabaca zaman dağılımı.</figcaption>
</figure>

### 1. Anla: soru sor

Soruyu kendi cümlelerinle tekrar et. Sonra netleştir:

- Girdi ne kadar büyük olabilir? (Hangi karmaşıklığın yeteceğini söyler.)
- Boş, negatif, tekrar eden değer olabilir mi? Sıralı mı?
- Sonuç ne dönmeli: indeks mi, değer mi, hepsi mi, ilki mi? Bulunamazsa ne?
- Girdiyi değiştirebilir miyim (yerinde mi)?

### 2. Örnekle

Küçük bir örneği elle çöz; bir de **kenar durum** örneği yaz (boş dizi, tek eleman). Çoğu zaman algoritma elle çözerken ortaya çıkar.

### 3. Kaba kuvvet çözümü söyle

“Akla ilk gelen, her çifti denemek: O(n²) zaman, O(1) alan.” Kodlamana gerek yok ama **söylemek** önemli: masaya bir çözüm koymuş olursun.

### 4. İyileştir

“Nerede tekrar iş yapıyorum?” diye sor ve kalıplara bak: hash ile arama, sıralama + iki işaretçi, kayan pencere, önek toplamı, BFS/DFS, DP. Bkz. [problem kalıpları](/veri-yapilari-ve-algoritmalar/problem-kaliplari/). Yaklaşımı **kodlamadan önce** anlat ve mülakatçının onayını al: “Hash ile O(n)'e indirebilirim, bu yaklaşımla devam edeyim mi?”

### 5. Kodla

- **Sesli düşün:** Ne yaptığını ve nedenini söyle. Mülakatçı sana ancak düşünceni duyarsa yardım edebilir.
- Anlamlı değişken adları (`sol`, `sag`, `gorulen`; `i`, `j`, `x` değil).
- Karmaşık parçayı yardımcı fonksiyona ayır; gerekirse “bunu sonra yazacağım” diye önce iskeleti kur.
- En rahat olduğun dili kullan. TypeScript/JavaScript'te dikkat: `sort()` varsayılan olarak metin karşılaştırır, `shift()` O(n)'dir, `Map`/`Set` kullan.

### 6. Test et

“Bitti” demeden önce küçük örneği kodun üzerinde **satır satır elle izle**. Sonra kenar durumları dene. Hatayı kendin bulmak, mülakatçının bulmasından çok daha iyi görünür. En sonda zaman ve alan karmaşıklığını söyle.

## Takılırsan

- Sessiz kalma: “Şu an şuna takıldım: ... Şunu düşünüyorum ...”
- Daha küçük bir versiyonu çöz (n = 2, n = 3), örüntüye bak.
- Kısıtı gevşet: “Dizi sıralı olsaydı ne yapardım?”
- İpucu gelirse dinle ve kullan; ipucu almak eksi değil, ipucunu görmezden gelmek eksidir.
- Bilmediğin bir şeyi uydurma: “Bunun tam API'sini hatırlamıyorum, şöyle bir fonksiyon olduğunu varsayıyorum.”

## İşe yarayan cümleler

- “Başlamadan önce birkaç şeyi netleştirebilir miyim?”
- “Önce kaba kuvvet çözümünü söyleyeyim, sonra iyileştirelim.”
- “Burada bellekten feda edip zamanı O(n)'e indirebilirim.”
- “Bu kısmı basit tutuyorum, vakit kalırsa geri döneceğim.”
- “Kodumu şu örnekle bir izleyeyim.”

## Sık yapılan hatalar

- Soruyu tam anlamadan kodlamaya başlamak.
- Sessiz çalışmak.
- Tek seferde mükemmel çözümü bulmaya çalışıp hiçbir şey yazamamak.
- Kenar durumları (boş girdi, tek eleman, taşma) unutmak.
- Karmaşıklığı söylememek ya da yanlış söylemek.
- Mülakatçının ipuçlarını savunmaya geçip reddetmek.

## Ev ödevi (take-home) projesi

Bazı şirketler canlı kodlama yerine birkaç günlük bir proje verir. Değerlendirilenler: çalışıyor mu, **README** (nasıl çalıştırılır, hangi kararları neden aldın, eksikler neler), klasör yapısı ve okunabilirlik, **testler**, hata yönetimi, commit geçmişi. İstenenden fazlasını yapmak yerine isteneni temiz yapıp “vakit olsaydı şunları eklerdim” diye yazmak daha iyi sonuç verir.

## Kendini sına

<details>
<summary>Mülakatçı “Bu çözüm yeterli, ama daha iyisi var mı?” derse?</summary>

Önce mevcut karmaşıklığı söyle. Sonra darboğazı göster (“iç döngü her seferinde baştan arıyor”). Bunun için bir veri yapısı (hash, heap) ya da kalıp (iki işaretçi, sıralama) öner. Teorik alt sınırı da düşün: her elemana en az bir kez bakmak gerekiyorsa O(n)'den iyisi olmaz; bunu söylemek de iyi bir cevaptır.

</details>

<details>
<summary>Hiç çözemediğin bir soru geldi. Ne yaparsın?</summary>

Pes etme ve sessiz kalma. Soruyu örneklerle anlamaya çalış, kaba kuvvet çözümünü yaz ve karmaşıklığını söyle, daha küçük versiyonunu çöz, düşüncelerini paylaş. Çalışan bir kaba kuvvet çözümü ve iyi bir iletişim çoğu zaman “geçti” için yeterlidir.

</details>
