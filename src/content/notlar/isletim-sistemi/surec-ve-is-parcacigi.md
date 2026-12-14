---
title: Süreç, iş parçacığı ve bellek
description: Process ile thread farkı, eşzamanlılık ile paralellik, stack ve heap, bağlam değiştirme, sanal bellek ve çöp toplayıcı.
order: 1
---

> **Kısaca:** **Süreç** (process) çalışan bir programdır ve **kendi bellek alanına** sahiptir. **İş parçacığı** (thread) bir sürecin içindeki yürütme hattıdır; aynı süreçteki thread'ler **belleği paylaşır**. Paylaşım hızlı iletişim sağlar ama yarış durumlarına kapı açar. **Eşzamanlılık** işleri sırayla dönüştürmek, **paralellik** gerçekten aynı anda çalıştırmaktır.

## Süreç ve iş parçacığı

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 214" role="img" aria-label="Bir süreç: kod, heap ve açık dosyalar bütün iş parçacıklarınca paylaşılır; her iş parçacığının kendi stack'i ve yazmaçları vardır. Yanında ayrı belleği olan ikinci bir süreç.">
<rect class="box" x="0" y="0" width="440" height="210" rx="10"/><text class="sans b sm" x="14" y="20">Süreç A</text>
<rect class="box hl" x="14" y="34" width="412" height="64" rx="6"/>
<text class="sans sm b" x="28" y="54">Paylaşılan</text>
<text class="sm" x="28" y="78">kod · heap · global değişkenler · açık dosyalar</text>
<rect class="box warm" x="14" y="112" width="128" height="84" rx="6"/><text class="c sm b" x="78" y="132">Thread 1</text><text class="c sm" x="78" y="156">kendi stack'i</text><text class="c sm mut" x="78" y="176">yazmaçlar, PC</text>
<rect class="box warm" x="156" y="112" width="128" height="84" rx="6"/><text class="c sm b" x="220" y="132">Thread 2</text><text class="c sm" x="220" y="156">kendi stack'i</text><text class="c sm mut" x="220" y="176">yazmaçlar, PC</text>
<rect class="box warm" x="298" y="112" width="128" height="84" rx="6"/><text class="c sm b" x="362" y="132">Thread 3</text><text class="c sm" x="362" y="156">kendi stack'i</text><text class="c sm mut" x="362" y="176">yazmaçlar, PC</text>
<rect class="box" x="470" y="0" width="170" height="210" rx="10"/><text class="sans b sm" x="484" y="20">Süreç B</text>
<text class="c sm mut sans" x="555" y="96">kendi ayrı</text><text class="c sm mut sans" x="555" y="116">belleği</text>
<line class="ln dash" x1="440" y1="150" x2="470" y2="150"/><text class="c sm mut sans" x="555" y="168">iletişim: IPC,</text><text class="c sm mut sans" x="555" y="188">soket, dosya</text>
</svg>
</div>
</figure>

| | Süreç (process) | İş parçacığı (thread) |
|---|---|---|
| Bellek | **ayrı** (izole) | aynı süreçtekilerle **ortak** |
| Oluşturma maliyeti | yüksek | düşük |
| İletişim | IPC, soket, pipe (yavaş) | ortak bellek (hızlı ama riskli) |
| Biri çökerse | diğerleri etkilenmez | **bütün süreç** çöker |
| Örnek | Chrome her sekmeyi ayrı süreçte açar | Java/C# web sunucusunda her istek bir thread |

**Node.js'te:** JavaScript kodun tek thread'de çalışır; `worker_threads` ayrı thread (kendi event loop'u, mesajla iletişim), `cluster` / `child_process` ayrı süreç açar. Bkz. [Node.js nasıl çalışır?](/backend/nodejs/)

## Eşzamanlılık ve paralellik

<figure class="dg">
<div class="scroll">
<svg viewBox="0 0 640 134" role="img" aria-label="Üstte tek çekirdek: A ve B işleri sırayla parça parça çalışıyor. Altta iki çekirdek: A ve B gerçekten aynı anda çalışıyor.">
<text class="sm b l sans" x="0" y="26">Eşzamanlılık</text><text class="sm mut l sans" x="0" y="44">1 çekirdek</text>
<rect class="box hl" x="130" y="16" width="70" height="30"/><rect class="box warm" x="200" y="16" width="70" height="30"/><rect class="box hl" x="270" y="16" width="70" height="30"/><rect class="box warm" x="340" y="16" width="70" height="30"/><rect class="box hl" x="410" y="16" width="70" height="30"/><rect class="box warm" x="480" y="16" width="70" height="30"/>
<text class="c sm" x="165" y="31">A</text><text class="c sm" x="235" y="31">B</text><text class="c sm" x="305" y="31">A</text><text class="c sm" x="375" y="31">B</text><text class="c sm" x="445" y="31">A</text><text class="c sm" x="515" y="31">B</text>
<text class="sm b l sans" x="0" y="88">Paralellik</text><text class="sm mut l sans" x="0" y="106">2 çekirdek</text>
<rect class="box hl" x="130" y="72" width="210" height="24"/><text class="c sm" x="235" y="84">A</text>
<rect class="box warm" x="130" y="100" width="210" height="24"/><text class="c sm" x="235" y="112">B</text>
<line class="ln arr" x1="130" y1="130" x2="600" y2="130"/><text class="r sm mut sans" x="600" y="118">zaman</text>
</svg>
</div>
<figcaption>Eşzamanlılık bir yapı meselesidir (birden çok işi yönetmek), paralellik bir yürütme meselesidir (aynı anda yapmak).</figcaption>
</figure>

- **I/O ağırlıklı** işler (ağ, disk bekleyen) eşzamanlılıktan büyük kazanç sağlar: beklerken başka iş yapılır. Node.js bu yüzden başarılıdır.
- **CPU ağırlıklı** işler (görüntü işleme, şifreleme) ancak **paralellikle** hızlanır: birden çok çekirdek gerekir.

## Bağlam değiştirme (context switch)

İşletim sistemi bir thread'i durdurup başkasını çalıştırırken onun yazmaçlarını, program sayacını kaydeder ve diğerininkini yükler. Bu iş bedavaya değildir; binlerce thread açmak zamanın çoğunu geçişlerle harcatır. Bu yüzden **thread havuzları** (sabit sayıda thread, işler kuyrukta) kullanılır.

## Stack ve heap

| | Stack | Heap |
|---|---|---|
| Ne tutar | fonksiyon çağrı çerçeveleri, yerel değişkenler | nesneler, diziler, uzun ömürlü veri |
| Yönetim | otomatik: fonksiyon bitince silinir | dinamik: çöp toplayıcı ya da elle (`free`) |
| Hız | çok hızlı (sadece işaretçi kayar) | daha yavaş ayırma |
| Boyut | küçük, sabit (birkaç MB) | büyük |
| Hata | çok derin özyineleme → **stack overflow** | serbest bırakılmayan bellek → **bellek sızıntısı** |
| Paylaşım | her thread'in **kendi** stack'i | thread'ler **ortak** heap kullanır |

## Sanal bellek

Her süreç, sanki bütün belleğe tek başına sahipmiş gibi kendi **sanal adres alanını** görür. İşletim sistemi bu adresleri sayfalar (page) hâlinde gerçek belleğe eşler. Kazançlar: süreçler birbirinin belleğine erişemez (**izolasyon**), fiziksel bellek yetmezse az kullanılan sayfalar diske taşınabilir (**swap**; çok olursa sistem yavaşlar).

## Çöp toplayıcı (garbage collector)

JavaScript, Java, C# belleği otomatik yönetir: **artık erişilemeyen** nesneleri bulup siler (V8 “mark and sweep” ve nesilsel toplama kullanır: genç nesneler sık, yaşlılar seyrek taranır). Yine de **bellek sızıntısı** olur: erişilebilir kalan ama artık kullanılmayan referanslar yüzünden. JavaScript'te tipik sebepler:

- Kaldırılmayan olay dinleyicileri ve **bitirilmeyen abonelikler** (RxJS).
- Temizlenmeyen `setInterval`'lar.
- Sınırsız büyüyen global diziler/Map'ler (sınırsız önbellek).
- Closure'ların istemeden büyük nesneleri tutması.

Tespit: Chrome DevTools → Memory → heap snapshot karşılaştırması; Node'da `--inspect` ile aynısı.

## Kendini sına

<details>
<summary>Chrome neden her sekme için ayrı süreç kullanır?</summary>

İzolasyon için: bir sekme çöktüğünde ya da donduğunda diğerleri etkilenmez; kötü niyetli bir sayfa başka sekmenin belleğini okuyamaz (güvenlik, sandbox). Bedeli daha fazla bellek kullanımıdır.

</details>

<details>
<summary>Daha çok thread her zaman daha hızlı mıdır?</summary>

Hayır. CPU ağırlıklı işte çekirdek sayısından fazla thread kazanç getirmez, bağlam değiştirme maliyeti ekler. Paylaşılan veriye erişim kilitlerle sıraya girer. Amdahl yasası: işin paralel olmayan kısmı toplam hızlanmayı sınırlar.

</details>

<details>
<summary>Stack overflow ne zaman olur?</summary>

Çağrı yığını, ayrılan boyutu aşınca: genelde durma koşulu eksik ya da çok derin özyinelemede. JavaScript'te `RangeError: Maximum call stack size exceeded`. Çözüm: durma koşulunu düzeltmek ya da özyinelemeyi döngü + açık stack ile yazmak.

</details>
