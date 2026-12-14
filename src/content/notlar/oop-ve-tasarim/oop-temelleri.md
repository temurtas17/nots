---
title: OOP'nin dört temeli
description: Kapsülleme, soyutlama, kalıtım ve çok biçimlilik; interface ile abstract class farkı ve “kalıtım yerine bileşim”.
order: 1
---

> **Kısaca:** Nesne yönelimli programlama (OOP), veriyi ve o veri üzerinde çalışan davranışı **nesnelerde** birleştirir. Dört temel: **kapsülleme** (iç durumu gizle), **soyutlama** (sadece gerekeni göster), **kalıtım** (ortak davranışı devral), **çok biçimlilik** (aynı çağrı, farklı davranış).

## Sınıf ve nesne

**Sınıf** (class) bir kalıptır; **nesne** (object, instance) o kalıptan üretilmiş somut bir örnektir. `class Araba` bir tarif, `new Araba('34 ABC 34')` bir araba.

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 230" role="img" aria-label="Soyut Sekil sınıfı alan ve ciz metotlarını tanımlıyor. Daire ve Dikdortgen sınıfları Sekil'den türüyor ve alan metodunu kendi formülleriyle yazıyor.">
<rect class="box hl" x="220" y="10" width="200" height="74" rx="6"/>
<line class="ln" x1="220" y1="40" x2="420" y2="40"/>
<text class="c b" x="320" y="25"><tspan class="sm mut" style="font-weight:400">«abstract» </tspan>Sekil</text>
<text class="l sm" x="234" y="56">+ alan(): number</text><text class="l sm" x="234" y="74">+ tanit(): string</text>
<rect class="box" x="40" y="140" width="220" height="80" rx="6"/><line class="ln" x1="40" y1="166" x2="260" y2="166"/>
<text class="c b" x="150" y="153">Daire</text>
<text class="l sm" x="54" y="184">- yaricap: number</text><text class="l sm acc" x="54" y="204">+ alan() → π · r²</text>
<rect class="box" x="380" y="140" width="220" height="80" rx="6"/><line class="ln" x1="380" y1="166" x2="600" y2="166"/>
<text class="c b" x="490" y="153">Dikdortgen</text>
<text class="l sm" x="394" y="184">- en, boy: number</text><text class="l sm acc" x="394" y="204">+ alan() → en · boy</text>
<line class="ln arr" x1="150" y1="140" x2="285" y2="88"/><line class="ln arr" x1="490" y1="140" x2="355" y2="88"/>
<text class="c sm mut" x="190" y="104">extends</text><text class="c sm mut" x="450" y="104">extends</text>
</svg>
</div>
<figcaption>Ortak arayüz yukarıda, farklı davranış alt sınıflarda. Çağıran kod sadece “Sekil” bilir.</figcaption>
</figure>

```ts
abstract class Sekil {
  abstract alan(): number;                       // soyutlama: "ne" yapılacağı
  tanit() { return `Alanım ${this.alan().toFixed(2)}`; }
}

class Daire extends Sekil {                        // kalıtım
  constructor(private yaricap: number) { super(); } // kapsülleme: private
  alan() { return Math.PI * this.yaricap ** 2; }
}

class Dikdortgen extends Sekil {
  constructor(private en: number, private boy: number) { super(); }
  alan() { return this.en * this.boy; }
}

const sekiller: Sekil[] = [new Daire(1), new Dikdortgen(2, 3)];
sekiller.forEach((s) => console.log(s.tanit())); // çok biçimlilik
```

## Dört temel

### 1. Kapsülleme (encapsulation)

Nesnenin iç durumunu dışarıdan doğrudan değiştirilemez yap; değişiklik **kontrollü metotlardan** geçsin. `hesap.bakiye = -500` yazılamamalı; `hesap.paraCek(500)` bakiye yeterli mi diye kontrol etmeli. TypeScript'te `private`, `protected`, `readonly` ve JavaScript'te `#alan` bunu sağlar.

### 2. Soyutlama (abstraction)

Karmaşıklığı gizleyip sadece **gereken arayüzü** göstermek. Arabayı sürmek için motorun nasıl çalıştığını bilmen gerekmez; direksiyon ve pedal yeter. Kodda: `interface`, `abstract class`, iyi isimlendirilmiş public metotlar.

> **Kapsülleme ile soyutlama farkı sorulursa:** Soyutlama *ne gösterileceğiyle* (tasarım), kapsülleme *iç kısmın nasıl korunacağıyla* (uygulama) ilgilidir.

### 3. Kalıtım (inheritance)

Bir sınıf, başka bir sınıfın alanlarını ve metotlarını devralır (“**is-a**” ilişkisi: Daire **bir** Şekildir). Kod tekrarını azaltır ama alt sınıfı üst sınıfa **sıkı bağlar**: üst sınıftaki bir değişiklik bütün alt sınıfları etkiler.

### 4. Çok biçimlilik (polymorphism)

Aynı arayüz üzerinden yapılan çağrının, nesnenin gerçek türüne göre farklı davranması. Yukarıda `s.tanit()` her şekil için doğru `alan()`'ı çağırır.

- **Çalışma zamanı** (override): alt sınıf metodu yeniden yazar.
- **Derleme zamanı** (overload): aynı isim, farklı parametreler. (Java/C#'ta yaygın; TypeScript'te sadece imza düzeyinde.)

## Interface mi, abstract class mı?

| | Interface | Abstract class |
|---|---|---|
| Ne tanımlar | sadece **sözleşme** (imzalar) | sözleşme + **ortak kod** |
| Durum (alan) tutar mı | hayır | evet |
| Bir sınıf kaç tane alabilir | **birden çok** (`implements A, B`) | sadece **bir** (`extends`) |
| Ne zaman | “bu yeteneğe sahip” (Karşılaştırılabilir, Kaydedilebilir) | “bu ailenin üyesi”, ortak davranış var |

TypeScript'te interface derlenince **tamamen kaybolur**; sadece tip kontrolü içindir. Abstract class ise JavaScript'te gerçek bir sınıf olarak kalır.

## Kalıtım yerine bileşim (composition over inheritance)

Derin kalıtım zincirleri kırılgandır. Klasik örnek: `Kus` sınıfına `uc()` koydun, sonra `Penguen extends Kus` geldi. Bunun yerine davranışları **parça olarak** ver (“**has-a**” ilişkisi):

```ts
interface UcmaYetenegi { uc(): void; }

class Kus {
  constructor(private ucma?: UcmaYetenegi) {}   // davranış dışarıdan takılır
  uc() { this.ucma?.uc() ?? console.log('Uçamıyorum'); }
}

const serce = new Kus({ uc: () => console.log('Pır pır') });
const penguen = new Kus();
```

Angular'da servislerin bileşenlere **enjekte edilmesi** de bileşimdir: bileşen bir `HttpClient`'tan türemez, ona **sahip olur**.

## Kendini sına

<details>
<summary>Çok biçimliliği bir cümleyle anlat ve örnek ver.</summary>

Aynı mesaja farklı nesnelerin kendi türlerine uygun cevap vermesi. Örnek: Bir ödeme ekranı `odeme.al(tutar)` çağırır; nesne `KrediKarti`, `Havale` ya da `Cuzdan` olabilir, her biri kendi yöntemiyle öder. Ekran hangisi olduğunu bilmek zorunda değildir.

</details>

<details>
<summary>Kalıtımın dezavantajları neler?</summary>

Sıkı bağlılık (üst sınıf değişince alt sınıflar bozulur), derin hiyerarşilerin anlaşılmasının zorlaşması, “her alt sınıf her davranışı ister mi?” sorunu (penguen uçmaz) ve çoğu dilde tek kalıtım sınırı. Bu yüzden önce bileşim düşünülür.

</details>

<details>
<summary>static ile instance üyesi farkı ne?</summary>

Instance üyesi her nesneye aittir (`this.ad`). Static üye sınıfın kendisine aittir, nesne oluşturmadan çağrılır (`Math.max`, `Kullanici.olustur()`). Static metodlar `this` ile nesne durumuna erişemez.

</details>
