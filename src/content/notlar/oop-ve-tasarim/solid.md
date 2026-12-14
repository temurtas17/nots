---
title: SOLID ilkeleri
description: Değişmesi kolay kod için beş ilke; her biri için kötü ve iyi bir örnek.
order: 2
---

> **Kısaca:** SOLID, sınıfları **değişime dayanıklı** yazmak için beş ilkenin baş harfleridir: **S**ingle responsibility (tek sorumluluk), **O**pen/closed (genişlemeye açık, değişime kapalı), **L**iskov substitution (yerine geçebilme), **I**nterface segregation (arayüz ayrımı), **D**ependency inversion (bağımlılığın tersine çevrilmesi).

## S: Tek sorumluluk (Single Responsibility)

**Bir sınıfın değişmek için tek bir nedeni olmalı.**

```ts
// Kötü: rapor hem hesaplıyor, hem biçimlendiriyor, hem e-postayla gönderiyor
class Rapor {
  hesapla() { /* ... */ }
  pdfOlustur() { /* ... */ }
  epostaGonder() { /* ... */ }
}

// İyi: her biri ayrı değişebilir
class RaporHesaplayici { hesapla() { /* ... */ } }
class PdfYazici { yaz(rapor: RaporVerisi) { /* ... */ } }
class EpostaServisi { gonder(alici: string, ek: Blob) { /* ... */ } }
```

PDF kütüphanesi değişince sadece `PdfYazici` değişir. Angular'da “bileşen sadece görünümü yönetsin, iş mantığı ve HTTP çağrıları servise gitsin” önerisi bu ilkedir.

## O: Açık/kapalı (Open/Closed)

**Yeni davranış eklemek için mevcut kodu değiştirme, genişlet.**

```ts
// Kötü: her yeni ödeme türü için bu fonksiyon açılıp değiştiriliyor
function ode(tur: string, tutar: number) {
  if (tur === 'kart') { /* ... */ }
  else if (tur === 'havale') { /* ... */ }
  // yarın: else if (tur === 'kripto') ...
}

// İyi: yeni tür = yeni sınıf, eski koda dokunulmaz
interface OdemeYontemi { ode(tutar: number): void; }
class Kart implements OdemeYontemi { ode(t: number) { /* ... */ } }
class Havale implements OdemeYontemi { ode(t: number) { /* ... */ } }

const ode2 = (y: OdemeYontemi, tutar: number) => y.ode(tutar);
```

Uzun `if/else` ya da `switch (tur)` zincirleri bu ilkenin ihlal edildiğinin işaretidir.

## L: Liskov'un yerine geçme ilkesi (Liskov Substitution)

**Alt sınıf, üst sınıfın beklendiği her yerde sorunsuz kullanılabilmeli.** Alt sınıf üst sınıfın sözünü bozmamalı.

Klasik örnek: `Kare extends Dikdortgen`. Dikdörtgende `setEn(5)` sadece eni değiştirir. Karede eni değiştirmek boyu da değiştirir. Dikdörtgen bekleyen bir kod `setEn(5); setBoy(4)` yapıp alanı 20 bekler, karede 16 bulur. Matematikte kare bir dikdörtgendir ama **davranış olarak** yerine geçemez. Çözüm: ikisini ortak bir `Sekil` arayüzünden ayrı ayrı türetmek.

İhlal işaretleri: alt sınıfta `throw new Error('Desteklenmiyor')`, alt sınıfın parametreleri daha sıkı kısıtlaması, `if (x instanceof AltSinif)` kontrolleri.

## I: Arayüz ayrımı (Interface Segregation)

**Kimse kullanmadığı metotlara bağımlı olmaya zorlanmamalı.** Büyük bir arayüz yerine küçük, odaklı arayüzler.

```ts
// Kötü: basit yazıcı tarama ve faks metotlarını boş bırakmak zorunda
interface CokIslevliCihaz { yazdir(): void; tara(): void; faksla(): void; }

// İyi
interface Yazici { yazdir(): void; }
interface Tarayici { tara(): void; }
class BasitYazici implements Yazici { yazdir() { /* ... */ } }
class OfisCihazi implements Yazici, Tarayici { yazdir() {} tara() {} }
```

## D: Bağımlılığın tersine çevrilmesi (Dependency Inversion)

**Üst seviye modüller alt seviye ayrıntılara değil, soyutlamalara bağımlı olmalı.**

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 200" role="img" aria-label="Önce: SiparisServisi doğrudan PostgresDepo'ya bağımlı. Sonra: SiparisServisi bir SiparisDeposu arayüzüne bağımlı; PostgresDepo ve BellekDepo bu arayüzü uyguluyor.">
<text class="sans b sm" x="0" y="10">Önce</text>
<rect class="box" x="0" y="30" width="170" height="44" rx="6"/><text class="c" x="85" y="52">SiparisServisi</text>
<line class="ln arr" x1="85" y1="74" x2="85" y2="128"/>
<rect class="box bad" x="0" y="132" width="170" height="44" rx="6"/><text class="c" x="85" y="154">PostgresDepo</text>
<text class="sm mut sans l" x="96" y="102">doğrudan bağlı</text>
<line class="grid" x1="230" y1="0" x2="230" y2="190"/>
<text class="sans b sm" x="260" y="10">Sonra</text>
<rect class="box" x="260" y="30" width="170" height="44" rx="6"/><text class="c" x="345" y="52">SiparisServisi</text>
<line class="ln arr hl" x1="430" y1="52" x2="466" y2="52"/>
<rect class="box hl" x="470" y="22" width="170" height="60" rx="6"/><text class="c sm mut" x="555" y="40">«interface»</text><text class="c" x="555" y="62">SiparisDeposu</text>
<rect class="box ok" x="400" y="140" width="110" height="44" rx="6"/><text class="c sm" x="455" y="162">PostgresDepo</text>
<rect class="box ok" x="530" y="140" width="110" height="44" rx="6"/><text class="c sm" x="585" y="162">BellekDepo</text>
<line class="ln arr" x1="455" y1="140" x2="530" y2="86"/><line class="ln arr" x1="585" y1="140" x2="565" y2="86"/>
<text class="sm mut sans l" x="270" y="120">ikisi de arayüzü uygular</text>
</svg>
</div>
<figcaption>Servis artık veritabanını bilmiyor. Testte BellekDepo, canlıda PostgresDepo verilir.</figcaption>
</figure>

```ts
interface SiparisDeposu { kaydet(s: Siparis): Promise<void>; }

class SiparisServisi {
  constructor(private depo: SiparisDeposu) {}  // somut sınıf değil, arayüz
  async siparisVer(s: Siparis) { /* doğrula, hesapla */ await this.depo.kaydet(s); }
}

new SiparisServisi(new PostgresDepo(pool)); // canlı
new SiparisServisi(new BellekDepo());       // test
```

Bağımlılığı dışarıdan vermeye **dependency injection** (DI) denir; DIP'i uygulamanın en yaygın yolu budur. Angular'ın DI sistemi tam olarak bunu yapar: `constructor(private http: HttpClient)` ya da `inject(HttpClient)`.

## Kendini sına

<details>
<summary>SOLID'i bir cümleyle neden kullanırız?</summary>

Bir değişikliğin kodda dalga dalga yayılmasını önlemek için: her parça tek işe odaklanır, yeni özellik eski kodu bozmadan eklenir ve parçalar birbirinden bağımsız test edilebilir.

</details>

<details>
<summary>Dependency injection ile dependency inversion aynı şey mi?</summary>

Hayır. Inversion bir **ilke**: üst seviye kod soyutlamalara bağımlı olsun. Injection bir **teknik**: bağımlılıkları sınıfın içinde `new` ile yaratmak yerine dışarıdan (constructor, parametre, DI container) vermek. Injection, inversion'ı uygulamanın yoludur.

</details>

<details>
<summary>SOLID'e körü körüne uymanın bir zararı olur mu?</summary>

Olur: her şey için arayüz ve sınıf açmak gereksiz karmaşıklık yaratır (over-engineering). İlkeler, gerçekten değişmesi beklenen yerlerde uygulanmalı. “YAGNI” (ihtiyacın olmayacak) ve “KISS” (basit tut) ilkeleri bu dengeyi hatırlatır.

</details>
