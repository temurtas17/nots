---
title: Docker ve CI/CD
description: Konteyner ile sanal makine, imaj ve konteyner, Dockerfile ve docker compose; sürekli entegrasyon, sürekli teslim ve yayın stratejileri.
order: 3
---

> **Kısaca:** **Docker**, uygulamayı bütün bağımlılıklarıyla birlikte bir **imaja** paketler; imaj her yerde aynı şekilde **konteyner** olarak çalışır (“benim makinemde çalışıyordu” biter). Konteynerler işletim sistemi çekirdeğini paylaştığı için sanal makinelerden çok daha hafiftir. **CI/CD**, her değişikliği otomatik test edip derleyen ve yayına götüren hattır.

## Konteyner ve sanal makine

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 220" role="img" aria-label="Solda sanal makineler: donanım, ana işletim sistemi, hypervisor ve her sanal makinede ayrı bir misafir işletim sistemi. Sağda konteynerler: donanım, ana işletim sistemi, Docker motoru ve üzerinde sadece kütüphane ve uygulama içeren üç konteyner.">
<text class="c sans b sm" x="145" y="10">Sanal makineler</text>
<rect class="box" x="0" y="184" width="290" height="28" rx="4"/><text class="c sm" x="145" y="198">Donanım</text>
<rect class="box" x="0" y="152" width="290" height="28" rx="4"/><text class="c sm" x="145" y="166">Ana işletim sistemi</text>
<rect class="box warm" x="0" y="120" width="290" height="28" rx="4"/><text class="c sm" x="145" y="134">Hypervisor</text>
<rect class="box bad" x="0" y="88" width="140" height="28" rx="4"/><text class="c sm" x="70" y="102">Misafir OS</text>
<rect class="box bad" x="150" y="88" width="140" height="28" rx="4"/><text class="c sm" x="220" y="102">Misafir OS</text>
<rect class="box" x="0" y="56" width="140" height="28" rx="4"/><text class="c sm" x="70" y="70">kütüphaneler</text>
<rect class="box" x="150" y="56" width="140" height="28" rx="4"/><text class="c sm" x="220" y="70">kütüphaneler</text>
<rect class="box hl" x="0" y="24" width="140" height="28" rx="4"/><text class="c sm" x="70" y="38">uygulama</text>
<rect class="box hl" x="150" y="24" width="140" height="28" rx="4"/><text class="c sm" x="220" y="38">uygulama</text>
<text class="c sans b sm" x="495" y="10">Konteynerler</text>
<rect class="box" x="350" y="184" width="290" height="28" rx="4"/><text class="c sm" x="495" y="198">Donanım</text>
<rect class="box" x="350" y="152" width="290" height="28" rx="4"/><text class="c sm" x="495" y="166">Ana işletim sistemi (çekirdek)</text>
<rect class="box ok" x="350" y="120" width="290" height="28" rx="4"/><text class="c sm" x="495" y="134">Docker motoru</text>
<rect class="box" x="350" y="88" width="90" height="28" rx="4"/><text class="c sm" x="395" y="102">kütüph.</text>
<rect class="box" x="450" y="88" width="90" height="28" rx="4"/><text class="c sm" x="495" y="102">kütüph.</text>
<rect class="box" x="550" y="88" width="90" height="28" rx="4"/><text class="c sm" x="595" y="102">kütüph.</text>
<rect class="box hl" x="350" y="56" width="90" height="28" rx="4"/><text class="c sm" x="395" y="70">Node API</text>
<rect class="box hl" x="450" y="56" width="90" height="28" rx="4"/><text class="c sm" x="495" y="70">Postgres</text>
<rect class="box hl" x="550" y="56" width="90" height="28" rx="4"/><text class="c sm" x="595" y="70">Redis</text>
</svg>
</div>
<figcaption>Sanal makinede her uygulama kendi işletim sistemini taşır (GB'lar, dakikalar). Konteyner çekirdeği paylaşır (MB'lar, saniyeler).</figcaption>
</figure>

| | Sanal makine | Konteyner |
|---|---|---|
| İzolasyon | **tam** (ayrı çekirdek) | süreç düzeyinde (aynı çekirdek) |
| Boyut | GB'lar | MB'lar |
| Açılış | dakikalar | **saniyeler** |
| Ne zaman | farklı işletim sistemi, sıkı güvenlik sınırı | uygulama paketleme, mikroservis, CI |

## Temel kavramlar

- **İmaj (image):** Uygulamanın salt okunur şablonu; katmanlardan oluşur. Bir **sınıf** gibi.
- **Konteyner:** İmajın çalışan örneği. Bir **nesne** gibi. Silinince içindeki değişiklikler kaybolur.
- **Volume:** Konteyner silinse de kalan veri (veritabanı dosyaları buraya).
- **Registry:** İmaj deposu (Docker Hub, GitHub Container Registry).
- **Port yayınlama:** `-p 8080:3000` → makinenin 8080'i, konteynerin 3000'ine.

## Bir Node.js Dockerfile'ı

```dockerfile
# 1. aşama: derle
FROM node:24-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci                      # önce bağımlılıklar: kod değişse de bu katman önbellekten gelir
COPY . .
RUN npm run build

# 2. aşama: sadece çalışması gerekenler
FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY package*.json ./
RUN npm ci --omit=dev
COPY --from=build /app/dist ./dist
USER node                       # root olarak çalıştırma
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

- **Katman önbelleği:** Az değişeni (bağımlılıklar) üste, sık değişeni (kod) alta koy; derleme hızlanır.
- **Çok aşamalı derleme (multi-stage):** Derleme araçları son imaja girmez; imaj küçük ve güvenli olur.
- `.dockerignore` ile `node_modules`, `.git`, `.env` imaja girmesin.

## docker compose

Birden çok konteyneri birlikte tanımlar; yerel geliştirme ortamını tek komutla kurar:

```yaml
services:
  api:
    build: .
    ports: ["3000:3000"]
    environment:
      DATABASE_URL: postgres://app:gizli@db:5432/app   # servis adı = ağdaki adres
    depends_on: [db]
  db:
    image: postgis/postgis:17-3.5
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: gizli
    volumes: ["pgdata:/var/lib/postgresql/data"]
volumes:
  pgdata:
```

`docker compose up -d` hepsini başlatır, `docker compose logs -f api` logları izler, `docker compose down` durdurur.

## CI/CD hattı

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 96" role="img" aria-label="Push, lint ve test, derleme, imaj, test ortamına yayın, onay ve canlıya yayın adımlarından oluşan hat.">
<rect class="box" x="0" y="20" width="70" height="40" rx="6"/><text class="c sm" x="35" y="40">push/PR</text>
<rect class="box hl" x="88" y="20" width="96" height="40" rx="6"/><text class="c sm" x="136" y="40">lint + test</text>
<rect class="box hl" x="202" y="20" width="80" height="40" rx="6"/><text class="c sm" x="242" y="40">derle</text>
<rect class="box hl" x="300" y="20" width="80" height="40" rx="6"/><text class="c sm" x="340" y="40">imaj</text>
<rect class="box warm" x="398" y="20" width="80" height="40" rx="6"/><text class="c sm" x="438" y="40">staging</text>
<rect class="box ok" x="540" y="20" width="100" height="40" rx="6"/><text class="c sm b" x="590" y="40">canlı</text>
<line class="ln arr" x1="70" y1="40" x2="85" y2="40"/><line class="ln arr" x1="184" y1="40" x2="199" y2="40"/><line class="ln arr" x1="282" y1="40" x2="297" y2="40"/><line class="ln arr" x1="380" y1="40" x2="395" y2="40"/><line class="ln arr" x1="478" y1="40" x2="537" y2="40"/>
<text class="c sm mut sans" x="508" y="30">onay</text>
<text class="c sm acc sans" x="234" y="82">CI: her değişiklikte</text><text class="c sm wrm sans" x="520" y="82">CD: otomatik ya da tek tıkla</text>
</svg>
</div>
</figure>

- **Sürekli entegrasyon (CI):** Her push/PR'da kod otomatik derlenir, lint ve testler çalışır. Kırık kod `main`'e girmez.
- **Sürekli teslim (continuous delivery):** Her başarılı derleme **yayınlanmaya hazırdır**; canlıya çıkış bir onayla olur.
- **Sürekli dağıtım (continuous deployment):** Onay bile yok; testleri geçen her değişiklik otomatik canlıya çıkar.
- Araçlar: GitHub Actions, GitLab CI, Jenkins. (Bu not sitesi de GitHub Actions ile her push'ta derlenip GitHub Pages'e yayınlanıyor.)

## Yayın stratejileri

| Strateji | Nasıl | Artı | Eksi |
|---|---|---|---|
| **Rolling** | sunucular sırayla yeni sürüme geçer | ek kaynak az | bir süre iki sürüm birlikte çalışır |
| **Blue-green** | yeni sürüm ayrı ortamda kurulur, trafik bir anda çevrilir | **anında geri dönüş** | iki kat kaynak |
| **Canary** | trafiğin küçük bir kısmı (%5) yeni sürüme, sorun yoksa artırılır | risk küçük | izleme ve yönlendirme altyapısı ister |
| **Feature flag** | kod canlıda ama özellik kapalı; bayrakla açılır | yayın ile açılışı ayırır | bayrak borcu birikir |

Veritabanı değişikliklerinde (migration) **geriye uyumlu** adımlar: önce yeni kolonu ekle, kod iki halde de çalışsın, sonra eskiyi kaldır. Böylece rolling ve geri dönüş güvenli olur.

## Kendini sına

<details>
<summary>Konteyner silinince veritabanındaki veri gider mi?</summary>

Veri konteynerin kendi yazılabilir katmanındaysa evet. Bu yüzden veritabanı dosyaları bir **volume**'a bağlanır; konteyner silinip yeniden oluşturulsa da veri kalır. Canlıda veritabanları genelde yönetilen servislerde ya da ayrı, yedeklenen depolamada tutulur.

</details>

<details>
<summary>Ortam değişkenlerini imaja gömmek neden yanlış?</summary>

Aynı imaj test, staging ve canlıda farklı ayarlarla çalışabilmeli (“bir kez derle, her yerde çalıştır”). Gizli bilgiler imaja girerse imaja erişen herkes görür. Ayarlar çalışma anında ortam değişkeni ya da gizli bilgi yöneticisiyle verilir (12-factor uygulama ilkesi).

</details>

<details>
<summary>Kubernetes ne işe yarar? (kısaca)</summary>

Çok sayıda konteyneri birden çok makinede yönetir: istenen sayıda kopyayı ayakta tutar, çökeni yeniden başlatır, yüke göre ölçekler, yeni sürümü kademeli yayar, servisler arası ağ ve yük dengelemeyi sağlar. Küçük projeler için ağırdır; docker compose ya da yönetilen konteyner servisleri yeterli olabilir.

</details>
