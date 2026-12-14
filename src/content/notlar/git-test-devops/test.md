---
title: Yazılım testi
description: Test piramidi, birim, entegrasyon ve uçtan uca test; mock, stub ve spy; TDD döngüsü, kapsam yüzdesi ve iyi testin özellikleri.
order: 2
---

> **Kısaca:** Testler **piramit** gibi düşünülür: tabanda çok sayıda hızlı **birim testi**, ortada daha az **entegrasyon testi**, tepede birkaç yavaş **uçtan uca (E2E) test**. İyi test hızlıdır, bağımsızdır, her seferinde aynı sonucu verir ve **davranışı** test eder (iç uygulamayı değil).

## Test piramidi

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 220" role="img" aria-label="Test piramidi: tabanda çok sayıda birim testi, ortada entegrasyon testleri, tepede az sayıda uçtan uca test. Yukarı çıktıkça testler yavaşlar ve pahalılaşır.">
<polygon class="box bad" points="240,10 312.6,76 167.4,76"/>
<polygon class="box warm" points="167.4,76 312.6,76 386.3,143 93.7,143"/>
<polygon class="box ok" points="93.7,143 386.3,143 460,210 20,210"/>
<text class="c sm b" x="240" y="56">E2E</text>
<text class="c sm b" x="240" y="104">Entegrasyon</text><text class="c sm mut sans" x="240" y="124">API + veritabanı, bileşen + servis</text>
<text class="c sm b" x="240" y="170">Birim (unit)</text><text class="c sm mut sans" x="240" y="190">tek fonksiyon, tek sınıf</text>
<line class="ln arr" x1="500" y1="200" x2="500" y2="20"/>
<text class="l sm sans" x="514" y="28">daha yavaş</text><text class="l sm sans" x="514" y="46">daha pahalı</text><text class="l sm sans" x="514" y="64">daha kırılgan</text>
<text class="l sm sans" x="514" y="166">daha hızlı</text><text class="l sm sans" x="514" y="184">daha çok sayıda</text><text class="l sm sans" x="514" y="202">hatayı tam gösterir</text>
</svg>
</div>
</figure>

| | Birim | Entegrasyon | Uçtan uca (E2E) |
|---|---|---|---|
| Neyi test eder | tek fonksiyon/sınıf, bağımlılıklar taklit | birkaç parça birlikte (API + gerçek DB) | bütün sistem, kullanıcı gibi tarayıcıda |
| Hız | milisaniye | saniye | saniyeler–dakikalar |
| Araçlar | Jest, Vitest, Jasmine | Supertest, Testcontainers, Angular TestBed | Playwright, Cypress |
| Hata olunca | yeri tam belli | daha geniş alan | “bir yerde bir şey bozuk” |

## Bir birim testi

**AAA** kalıbı: **Arrange** (hazırla), **Act** (çalıştır), **Assert** (kontrol et).

```ts
// kdvEkle.ts
export const kdvEkle = (tutar: number, oran = 0.2) => Math.round(tutar * (1 + oran) * 100) / 100;

// kdvEkle.spec.ts
describe('kdvEkle', () => {
  it('varsayılan %20 KDV ekler', () => {
    expect(kdvEkle(100)).toBe(120);
  });
  it('kuruşu doğru yuvarlar', () => {
    expect(kdvEkle(10.555, 0.1)).toBe(11.61);
  });
  it('sıfır tutarda sıfır döner', () => {
    expect(kdvEkle(0)).toBe(0);
  });
});
```

Kenar durumlarını unutma: boş liste, sıfır, negatif, `null`, çok büyük girdi, tarih/saat dilimi sınırları.

## Test dublörleri: mock, stub, spy, fake

| Tür | Ne yapar | Örnek |
|---|---|---|
| **Stub** | sabit cevap döner | `kullaniciGetir` her zaman `{ id: 1 }` döner |
| **Mock** | beklenen çağrıları **doğrular** | “`epostaGonder` bir kez, şu adresle çağrıldı mı?” |
| **Spy** | gerçeğini çağırır ama çağrıları kaydeder | `jest.spyOn(servis, 'kaydet')` |
| **Fake** | basitleştirilmiş çalışan sürüm | bellek içi veritabanı (`BellekDepo`) |

Bağımlılıkları dışarıdan almak (DI) taklit etmeyi kolaylaştırır. Bkz. [SOLID: bağımlılığın tersine çevrilmesi](/oop-ve-tasarim/solid/).

> **Fazla mock tehlikesi:** Her şeyi taklit eden test, kodun **nasıl yazıldığını** test eder; kod iyileştirildiğinde (refactor) davranış aynı kalsa bile kırılır. Sınırları (ağ, zaman, rastgelelik, e-posta) taklit et, kendi iş mantığını değil.

## TDD: kırmızı, yeşil, iyileştir

1. **Kırmızı:** Önce başarısız olan küçük bir test yaz.
2. **Yeşil:** Testi geçirecek en basit kodu yaz.
3. **İyileştir (refactor):** Testler yeşilken kodu temizle.

Kazancı: test edilebilir tasarım, gereksinimin önceden netleşmesi, güvenli refactor. Her yerde katı uygulanmasa da hata düzeltirken **önce hatayı yakalayan testi yazmak** çok iyi bir alışkanlıktır (regresyon testi).

## Kapsam (coverage) yüzdesi

Testlerin çalıştırdığı satır/dal oranı. **Düşük kapsam** test edilmemiş kodu gösterir; ama **yüksek kapsam kaliteyi garanti etmez**: `expect` içermeyen bir test de satırları “kapsar”. Kritik iş mantığında yüksek, basit yapıştırıcı kodda makul hedef koy.

## İyi testin özellikleri (FIRST)

- **Fast:** Hızlı; yoksa çalıştırılmaz.
- **Independent:** Sırası değişince sonucu değişmez; testler birbirinin verisine dayanmaz.
- **Repeatable:** Her ortamda aynı sonuç: saati, rastgeleliği, ağı kontrol altına al. Bazen geçip bazen kalan (**flaky**) test güveni öldürür.
- **Self-validating:** Sonucu kendisi söyler (geçti/kaldı), log okumaya gerek kalmaz.
- **Timely:** Kodla birlikte yazılır, sonraya bırakılmaz.

## Kendini sına

<details>
<summary>Neden E2E testleri piramidin tepesinde ve az sayıda?</summary>

Yavaştırlar (tarayıcı, gerçek sunucu, veritabanı), ortamdan kaynaklı nedenlerle ara sıra başarısız olurlar (flaky) ve bozulduklarında hatanın yerini göstermezler. Ama kullanıcı akışının gerçekten çalıştığını sadece onlar kanıtlar; bu yüzden kritik yollar (giriş, ödeme, kayıt) için birkaç tane tutulur.

</details>

<details>
<summary>Zamana bağlı bir fonksiyonu (ör. “bugün mesai saati mi?”) nasıl test edersin?</summary>

Şu anki zamanı fonksiyonun içinde `new Date()` ile almak yerine parametre ya da enjekte edilen bir saat servisi olarak ver. Testte sabit tarihler geçersin. Test çatılarının sahte zamanlayıcıları da kullanılabilir (`jest.useFakeTimers`, `vi.setSystemTime`).

</details>

<details>
<summary>Bir hata canlıda çıktı. Test açısından ne yaparsın?</summary>

Önce hatayı yeniden üreten bir test yazarım (kırmızı), sonra düzeltirim (yeşil). Böylece hata düzeldiği kanıtlanır ve ileride geri gelirse test yakalar. Hatanın neden testlerden kaçtığını da sorgularım: eksik kenar durumu mu, entegrasyon boşluğu mu?

</details>
