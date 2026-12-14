---
title: Tasarım kalıpları
description: Singleton, Factory, Builder, Adapter, Decorator, Facade, Observer ve Strategy; ne işe yararlar, nerede görürsün?
order: 3
---

> **Kısaca:** Tasarım kalıpları (design patterns), sık karşılaşılan tasarım sorunlarına **denenmiş çözümlerin adlarıdır**. Üç aileye ayrılır: **oluşturucu** (nesne nasıl yaratılır), **yapısal** (nesneler nasıl birleşir), **davranışsal** (nesneler nasıl haberleşir). Mülakatta ezber değil, “bunu nerede kullandın?” sorulur.

## Hızlı tablo

| Kalıp | Aile | Bir cümlede | Nerede görürsün |
|---|---|---|---|
| **Singleton** | oluşturucu | Sınıftan tek bir örnek olsun | Angular `providedIn: 'root'` servisleri, veritabanı havuzu |
| **Factory** | oluşturucu | Hangi sınıfın yaratılacağına bir fonksiyon karar versin | `document.createElement('div')` |
| **Builder** | oluşturucu | Karmaşık nesneyi adım adım kur | Sorgu kurucular: `knex('users').where(...).orderBy(...)` |
| **Adapter** | yapısal | Uyumsuz arayüzü beklenen arayüze çevir | Eski bir API'yi yeni modele saran servis |
| **Decorator** | yapısal | Nesneye davranış ekle, sınıfı değiştirmeden | Express middleware, HTTP interceptor |
| **Facade** | yapısal | Karmaşık bir alt sisteme basit bir kapı | `HttpClient` (XHR/fetch ayrıntılarını gizler) |
| **Observer** | davranışsal | Değişince abonelere haber ver | RxJS, DOM olayları, Node `EventEmitter` |
| **Strategy** | davranışsal | Algoritmayı çalışma anında değiştir | Sıralama karşılaştırıcısı, ödeme yöntemi seçimi |

## Singleton

```ts
class Ayarlar {
  private static ornek?: Ayarlar;
  private constructor(public readonly apiUrl: string) {}   // dışarıdan new yok
  static al() { return (this.ornek ??= new Ayarlar(process.env.API_URL!)); }
}
Ayarlar.al() === Ayarlar.al(); // true
```

JavaScript'te bir **ES modülü** zaten bir kez yüklenir; modülden dışa aktarılan nesne pratikte singleton'dır.

**Eleştirisi:** Gizli global durumdur; testte değiştirmek zordur ve bağımlılıkları saklar. Bu yüzden elle singleton yazmak yerine DI container'ın “tek örnek” ayarı tercih edilir.

## Factory

Çağıran, hangi somut sınıfın döneceğini bilmez:

```ts
function bildirimOlustur(kanal: 'eposta' | 'sms' | 'push'): Bildirim {
  switch (kanal) {
    case 'eposta': return new EpostaBildirimi();
    case 'sms':    return new SmsBildirimi();
    case 'push':   return new PushBildirimi();
  }
}
```

## Observer (gözlemci)

Bir **konu** (subject) durumunu değiştirdiğinde, ona **abone olan** (observer) herkesi bilgilendirir. Konu, abonelerin kim olduğunu bilmek zorunda değildir: gevşek bağlılık.

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 190" role="img" aria-label="Sepet konusu değiştiğinde üç aboneye bildirim gidiyor: sepet sayacı, toplam tutar ve kampanya bileşeni.">
<rect class="box hl" x="20" y="65" width="170" height="60" rx="8"/><text class="c b" x="105" y="86">Sepet</text><text class="c sm mut" x="105" y="106">(subject)</text>
<rect class="box" x="400" y="10" width="220" height="44" rx="8"/><text class="c sm" x="510" y="32">Sepet sayacı (header)</text>
<rect class="box" x="400" y="73" width="220" height="44" rx="8"/><text class="c sm" x="510" y="95">Toplam tutar</text>
<rect class="box" x="400" y="136" width="220" height="44" rx="8"/><text class="c sm" x="510" y="158">Kampanya önerisi</text>
<line class="ln arr hl" x1="190" y1="85" x2="396" y2="34"/><line class="ln arr hl" x1="190" y1="95" x2="396" y2="95"/><line class="ln arr hl" x1="190" y1="105" x2="396" y2="156"/>
<text class="c sm acc" x="295" y="82">notify()</text>
<text class="c sm mut sans" x="105" y="146">abone olanlar:</text><text class="c sm mut sans" x="105" y="164">subscribe()</text>
</svg>
</div>
</figure>

```ts
type Dinleyici<T> = (deger: T) => void;

class Konu<T> {
  private dinleyiciler = new Set<Dinleyici<T>>();
  abone(d: Dinleyici<T>) {
    this.dinleyiciler.add(d);
    return () => this.dinleyiciler.delete(d);   // aboneliği bitirme fonksiyonu
  }
  yayinla(deger: T) { this.dinleyiciler.forEach((d) => d(deger)); }
}
```

> **Bellek sızıntısı uyarısı:** Abonelikten çıkılmazsa, bileşen yok olsa bile dinleyici bellekte kalır. Angular'da `async` pipe ya da `takeUntilDestroyed()` bu yüzden önemlidir.

**Pub/Sub** Observer'ın akrabasıdır: arada bir **aracı** (mesaj kuyruğu, olay kanalı) vardır ve yayıncı ile abone birbirini hiç tanımaz.

## Strategy

Bir işi yapmanın birden çok yolu varsa, her yolu ayrı bir nesne/fonksiyon yap ve çalışma anında seç. `if/else` zincirinin yerine geçer (Open/Closed ilkesi):

```ts
const kargoUcreti: Record<string, (kg: number) => number> = {
  standart: (kg) => 30 + kg * 5,
  hizli:    (kg) => 60 + kg * 8,
  ucretsiz: () => 0,
};
const ucret = kargoUcreti[secim](2.5);
```

`array.sort((a, b) => a - b)` de bir strateji kalıbıdır: sıralama algoritması sabit, karşılaştırma stratejisi dışarıdan verilir.

## Decorator ve Adapter

- **Decorator:** Nesneyi saran ve aynı arayüzü sunan bir katman; asıl işi yaptırır, öncesine/sonrasına bir şey ekler (loglama, önbellek, yetki kontrolü). Express middleware zinciri ve Angular HTTP interceptor'ları bu mantıkla çalışır. (TypeScript'in `@Component` gibi **dekoratör sözdizimi** ayrı bir şeydir: sınıfa meta veri ekler.)
- **Adapter:** Priz dönüştürücüsü gibi: eski bir kütüphanenin `getUserById(id, cb)` arayüzünü, uygulamanın beklediği `kullaniciGetir(id): Promise<Kullanici>` arayüzüne çevirir.

## Mimari kalıplar (kısaca)

- **MVC / MVVM:** Veri (model), görünüm (view) ve aradaki kontrol katmanını ayırır. Angular bileşenleri MVVM'e yakındır: şablon = view, bileşen sınıfı = view model.
- **Repository:** Veri erişimini bir arayüzün arkasına koyar (`KullaniciDeposu.bul(id)`); iş mantığı SQL bilmez.
- **Dependency Injection:** Bağımlılıkları dışarıdan verir. Bkz. [SOLID](/oop-ve-tasarim/solid/).

## Kendini sına

<details>
<summary>Singleton neden bazen “anti-pattern” sayılır?</summary>

Global durum yaratır; kodun herhangi bir yeri onu değiştirebilir. Bağımlılıkları gizler (constructor'da görünmez), testte taklit etmeyi (mock) zorlaştırır ve çok iş parçacıklı ortamlarda dikkat ister. DI ile “tek örnek” yönetmek bu sorunları çözer.

</details>

<details>
<summary>Observer ile Pub/Sub farkı ne?</summary>

Observer'da konu, abonelerinin listesini kendisi tutar ve onları doğrudan çağırır. Pub/Sub'da arada bir aracı (broker, event bus) vardır; yayıncı ve abone birbirini bilmez, hatta farklı süreçlerde/sunucularda olabilir.

</details>

<details>
<summary>Projende kullandığın bir tasarım kalıbını anlat.</summary>

Kendi örneğinle cevapla. Fikir: Angular'da servisler (singleton + DI), HTTP interceptor ile her isteğe token eklemek (decorator/zincir), RxJS ile bileşenler arası veri akışı (observer), farklı harita katmanı türleri için ortak bir arayüz ve her tür için ayrı sınıf (strategy/factory). Neyi çözdüğünü ve alternatifini söyle.

</details>
