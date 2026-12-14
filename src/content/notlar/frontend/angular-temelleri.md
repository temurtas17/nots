---
title: Angular temelleri
description: Bileşen, şablon ve veri bağlama; direktifler, pipe'lar, servisler ve DI, yaşam döngüsü, yönlendirme, formlar ve interceptor'lar.
order: 2
---

> **Kısaca:** Angular, TypeScript ile yazılan, “her şey dahil” bir **framework**'tür: bileşenler, yönlendirme, formlar, HTTP ve DI hazır gelir. Uygulama bir **bileşen ağacıdır**; iş mantığı ve veri erişimi **servislere** konur ve **dependency injection** ile bileşenlere verilir. Yeni sürümlerde bileşenler varsayılan olarak **standalone**'dur ve durum için **signal**'ler öne çıkar.

## Bileşen (component)

Bir bileşen = TypeScript sınıfı + HTML şablonu + stil. Ekranın bir parçasını yönetir.

```ts
@Component({
  selector: 'app-kullanici-karti',
  imports: [DatePipe],
  template: `
    <h3>{{ kullanici().ad }}</h3>
    <p>Üyelik: {{ kullanici().kayit | date: 'dd.MM.yyyy' }}</p>
    <button (click)="sec.emit(kullanici().id)">Seç</button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class KullaniciKarti {
  kullanici = input.required<Kullanici>();  // ebeveynden veri (eski: @Input)
  sec = output<number>();                   // ebeveyne olay (eski: @Output + EventEmitter)
}
```

## Veri bağlama (data binding)

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 236" role="img" aria-label="Bileşen sınıfı ile şablon arasında dört bağlama: interpolation ve property binding sınıftan şablona, event binding şablondan sınıfa, iki yönlü bağlama iki yöne.">
<rect class="box hl" x="0" y="10" width="170" height="216" rx="8"/><text class="c b" x="85" y="106">Bileşen</text><text class="c b" x="85" y="128">sınıfı (TS)</text>
<rect class="box warm" x="470" y="10" width="170" height="216" rx="8"/><text class="c b" x="555" y="106">Şablon</text><text class="c b" x="555" y="128">(HTML)</text>
<line class="ln arr" x1="174" y1="44" x2="466" y2="44"/><text class="c" x="320" y="30">{{ ad }}</text><text class="c sm mut sans" x="320" y="60">interpolation: metin</text>
<line class="ln arr" x1="174" y1="100" x2="466" y2="100"/><text class="c" x="320" y="86">[disabled]="yukleniyor"</text><text class="c sm mut sans" x="320" y="116">property binding: özellik</text>
<line class="ln arr" x1="466" y1="156" x2="174" y2="156"/><text class="c" x="320" y="142">(click)="kaydet()"</text><text class="c sm mut sans" x="320" y="172">event binding: olay</text>
<line class="ln arr hl" x1="174" y1="212" x2="466" y2="212" style="marker-start:url(#ok-hl)"/><text class="c" x="320" y="198">[(ngModel)]="ara"</text><text class="c sm mut sans" x="320" y="226">iki yönlü</text>
</svg>
</div>
<figcaption>Köşeli parantez veri içeri, normal parantez olay dışarı. [( )] ikisi birden (“kutudaki muz”).</figcaption>
</figure>

## Şablon araçları

- **Kontrol akışı** (Angular 17+): `@if (kosul) { } @else { }`, `@for (k of liste; track k.id) { } @empty { }`, `@switch`. Eski karşılıkları `*ngIf`, `*ngFor` yapısal direktifleriydi. `track`, listede hangi elemanın değiştiğini anlamak için zorunludur; yanlış seçilirse bütün liste yeniden çizilir.
- **Direktifler:** Var olan elemana davranış ekler. **Özellik direktifi** görünümü/davranışı değiştirir (`[ngClass]`, kendi `appTooltip`'in); **yapısal direktif** DOM'a eleman ekler/çıkarır.
- **Pipe'lar:** Şablonda değeri biçimlendirir: `date`, `currency`, `async`, kendi `| tlFormat`'ın. **Pure** pipe sadece girdi referansı değişince yeniden çalışır.
- **`@defer`:** Bir şablon parçasını ve bağımlılıklarını tembel yükler (görünür olunca, etkileşimde...).
- **Content projection:** `<ng-content>` ile bileşene dışarıdan içerik yerleştirmek (kart, modal gibi kabuk bileşenler).

## Servisler ve dependency injection

İş mantığı, HTTP çağrıları ve bileşenler arası paylaşılan durum servislere konur:

```ts
@Injectable({ providedIn: 'root' })        // uygulama genelinde tek örnek
export class KullaniciServisi {
  private http = inject(HttpClient);
  listele() { return this.http.get<Kullanici[]>('/api/kullanicilar'); }
}

export class KullaniciListesi {
  private servis = inject(KullaniciServisi); // ya da constructor(private servis: KullaniciServisi)
}
```

**Injector hiyerarşisi:** Angular bir bağımlılığı önce bileşenin kendi injector'ında, sonra ebeveynlerinde, en son kök (root) injector'da arar.

- `providedIn: 'root'` → bütün uygulamada **tek örnek** (singleton) ve kullanılmazsa pakete girmez (tree-shakable).
- Bileşenin `providers: [...]` dizisine eklenirse → **her bileşen örneğine ayrı** bir servis.
- Route düzeyinde `providers` → sadece o sayfa grubuna özel.

## Yaşam döngüsü (lifecycle hooks)

| Sıra | Hook | Ne zaman | Tipik kullanım |
|---|---|---|---|
| 1 | `constructor` | sınıf oluşturulunca | sadece DI; girdiler henüz yok |
| 2 | `ngOnChanges` | girdi (input) değişince, ilk dahil | girdiye göre hesaplama |
| 3 | `ngOnInit` | ilk `ngOnChanges`'ten sonra, bir kez | veri yükleme, abonelik başlatma |
| 4 | `ngDoCheck` | her değişiklik kontrolünde | özel kontrol (nadiren) |
| 5 | `ngAfterContentInit` | `ng-content` içeriği yerleşince | |
| 6 | `ngAfterViewInit` | bileşenin görünümü ve çocukları hazır olunca | DOM'a erişim, `@ViewChild`, harita/grafik kütüphanesi başlatma |
| 7 | `ngOnDestroy` | bileşen yok edilmeden önce | **abonelikleri bitir**, zamanlayıcıları temizle |

(Her kontrolden sonra çalışan `ngAfterContentChecked` ve `ngAfterViewChecked` da var.) Yeni API'lerde `DestroyRef` ve `afterNextRender` gibi fonksiyonlar da kullanılır.

> **Harita bileşeni ipucu:** OpenLayers/Leaflet gibi bir kütüphane `div`'in DOM'da ve boyutunun belli olmasını ister; `ngOnInit`'te değil, `ngAfterViewInit`'te (ya da `afterNextRender`) başlatılır.

## Yönlendirme (routing)

```ts
export const routes: Routes = [
  { path: '', component: AnaSayfa },
  { path: 'projeler/:id', component: ProjeDetay, canActivate: [girisGerekli] },
  { path: 'yonetim', loadChildren: () => import('./yonetim/routes') }, // lazy loading
  { path: '**', component: BulunamadiSayfasi },
];
```

- **Guard'lar:** `canActivate` (girilebilir mi), `canDeactivate` (kaydedilmemiş değişiklikle çıkılsın mı), `canMatch`. Yeni sürümlerde basit fonksiyonlardır.
- **Resolver:** Sayfa açılmadan veriyi önceden getirir.
- Parametre okuma: `ActivatedRoute` ya da `withComponentInputBinding()` ile doğrudan `input()` olarak.

## Formlar

| | Template-driven | Reactive |
|---|---|---|
| Model nerede | şablonda (`ngModel`) | **sınıfta** (`FormGroup`, `FormControl`) |
| Doğrulama | direktiflerle | fonksiyonlarla, test edilebilir |
| Dinamik alan ekleme | zor | kolay (`FormArray`) |
| Ne zaman | basit formlar | karmaşık, dinamik, test edilecek formlar |

```ts
form = new FormGroup({
  eposta: new FormControl('', [Validators.required, Validators.email]),
  sifre: new FormControl('', Validators.minLength(8)),
});
```

## HTTP interceptor'ları

Her HTTP isteğinin arasına giren fonksiyonlar: token eklemek, hataları merkezi yakalamak (401'de girişe yönlendirmek), yükleniyor göstergesi, loglama.

```ts
export const tokenInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(OturumServisi).token();
  return next(token ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : req);
};
// provideHttpClient(withInterceptors([tokenInterceptor]))
```

İstekler değiştirilemez (immutable) olduğu için `clone` ile kopyalanır.

## Kendini sına

<details>
<summary>Angular ile React arasındaki temel fark?</summary>

Angular eksiksiz bir framework'tür (router, formlar, HTTP, DI, CLI dahil), TypeScript zorunludur ve şablon HTML'dir. React bir görünüm kütüphanesidir; yönlendirme, durum yönetimi gibi parçalar ayrıca seçilir, şablon yerine JSX kullanılır. Angular bileşen ağacını change detection ile günceller; React sanal DOM'u (virtual DOM) karşılaştırarak gerçek DOM'a fark yazar.

</details>

<details>
<summary>constructor ile ngOnInit farkı?</summary>

constructor TypeScript sınıfının kurucusudur; Angular orada sadece bağımlılıkları verir, `@Input` değerleri henüz gelmemiştir. ngOnInit, girdiler ilk kez atandıktan sonra bir kez çalışır; veri yükleme ve başlatma mantığı oraya konur.

</details>

<details>
<summary>Bileşenler arasında veri nasıl paylaşılır?</summary>

Ebeveyn → çocuk: `input()`. Çocuk → ebeveyn: `output()`. Uzak bileşenler arasında: ortak bir **servis** (içinde signal ya da BehaviorSubject). Daha büyük uygulamalarda NgRx gibi bir durum yönetimi kütüphanesi. Rotalar arasında: URL parametresi.

</details>

<details>
<summary>Standalone bileşen ne getirdi?</summary>

Eskiden her bileşen bir `NgModule`'e tanımlanmak zorundaydı. Standalone bileşen kendi bağımlılıklarını doğrudan `imports` dizisinde belirtir; modül katmanı kalkar, lazy loading ve tree-shaking kolaylaşır. Yeni sürümlerde varsayılandır.

</details>
